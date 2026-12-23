import pool from '../config/db';
import { AppointmentInput } from '../models/appointment.model';

type AppointmentRole =
    | 'Administrator'
    | 'Recepsioniste'
    | 'Doktor'
    | 'Pacient';

export class AppointmentService {

    private normalizeRole(role?: string): AppointmentRole | '' {
        const roles: Record<string, AppointmentRole> = {
            Admin: 'Administrator',
            Administrator: 'Administrator',
            Receptionist: 'Recepsioniste',
            Recepsioniste: 'Recepsioniste',
            Doctor: 'Doktor',
            Doktor: 'Doktor',
            Patient: 'Pacient',
            Pacient: 'Pacient'
        };

        return role ? roles[role] || '' : '';
    }

    // Merr vetëm terminet që i takojnë përdoruesit sipas rolit.
    async getAllAppointments(userId: number, role?: string) {
        const normalizedRole = this.normalizeRole(role);

        const result = await pool.query(`
            SELECT
                a.id,
                a.patient_id,
                a.doctor_id,
                a.appointment_date,
                a.status,
                a.reason,
                a.created_at,
                a.service_id,
                pu.first_name AS patient_first_name,
                pu.last_name AS patient_last_name,
                du.first_name AS doctor_first_name,
                du.last_name AS doctor_last_name,
                s.name AS service_name
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            LEFT JOIN users pu ON p.user_id = pu.id
            JOIN users du ON a.doctor_id = du.id
            LEFT JOIN services s ON a.service_id = s.id
            WHERE
                ($1 = 'Administrator' AND TRUE)
                OR ($1 = 'Recepsioniste' AND TRUE)
                OR ($1 = 'Doktor' AND a.doctor_id = $2)
                OR ($1 = 'Pacient' AND p.user_id = $2)
            ORDER BY a.appointment_date ASC
        `, [normalizedRole, userId]);

        return result.rows;
    }

    // Kontrollon nëse mjeku ka termin në atë datë dhe orë.
    private async checkAvailability(
        client: any,
        doctorId: number,
        appointmentDate: string,
        excludeId?: number
    ) {
        const result = await client.query(`
            SELECT id
            FROM appointments
            WHERE doctor_id = $1
              AND appointment_date = $2
              AND LOWER(status) NOT IN (
                  'cancelled',
                  'canceled',
                  'anuluar'
              )
              AND ($3::integer IS NULL OR id <> $3)
            LIMIT 1
        `, [doctorId, appointmentDate, excludeId ?? null]);

        if (result.rows.length > 0) {
            throw new Error('SLOT_TAKEN');
        }
    }

    // Krijon termin sipas rolit të përdoruesit.
    async createAppointmentForUser(
        userId: number,
        role: string,
        data: {
            patient_id?: number;
            doctor_id?: number;
            appointment_date: string;
            service_id?: number | null;
            reason?: string;
        }
    ) {
        const normalizedRole = this.normalizeRole(role);

        let patientId: number | undefined;
        let doctorId: number | undefined;

        if (normalizedRole === 'Pacient') {
            const patient = await pool.query(
                'SELECT id FROM patients WHERE user_id = $1',
                [userId]
            );

            if (patient.rows.length === 0) {
                throw new Error('PATIENT_PROFILE_NOT_FOUND');
            }

            patientId = patient.rows[0].id;
            doctorId = Number(data.doctor_id);
        } else if (normalizedRole === 'Doktor') {
            patientId = Number(data.patient_id);
            doctorId = userId;
        } else if (
            normalizedRole === 'Administrator' ||
            normalizedRole === 'Recepsioniste'
        ) {
            patientId = Number(data.patient_id);
            doctorId = Number(data.doctor_id);
        } else {
            throw new Error('ROLE_NOT_ALLOWED');
        }

        if (!patientId || !doctorId || !data.appointment_date) {
            throw new Error('MISSING_APPOINTMENT_DATA');
        }

        const patientCheck = await pool.query(
            'SELECT id FROM patients WHERE id = $1',
            [patientId]
        );

        if (patientCheck.rows.length === 0) {
            throw new Error('PATIENT_NOT_FOUND');
        }

        const doctorCheck = await pool.query(
            'SELECT id FROM doctors WHERE user_id = $1',
            [doctorId]
        );

        if (doctorCheck.rows.length === 0) {
            throw new Error('DOCTOR_NOT_FOUND');
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Bllokon përkohësisht kontrollin për të njëjtin mjek dhe orar.
            await client.query(
                'SELECT pg_advisory_xact_lock(hashtext($1))',
                [`${doctorId}:${data.appointment_date}`]
            );

            await this.checkAvailability(
                client,
                doctorId,
                data.appointment_date
            );

            const result = await client.query(
                `INSERT INTO appointments
                    (patient_id, doctor_id, appointment_date, status, reason, service_id)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING *`,
                [
                    patientId,
                    doctorId,
                    data.appointment_date,
                    'Pending',
                    data.reason || null,
                    data.service_id || null
                ]
            );

            await client.query('COMMIT');

            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Merr një termin vetëm nëse përdoruesi ka të drejtë ta shohë.
    async getAppointmentById(
        id: number,
        userId: number,
        role?: string
    ) {
        const normalizedRole = this.normalizeRole(role);

        const result = await pool.query(`
            SELECT
                a.*,
                pu.first_name AS patient_first_name,
                pu.last_name AS patient_last_name,
                du.first_name AS doctor_first_name,
                du.last_name AS doctor_last_name
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            LEFT JOIN users pu ON p.user_id = pu.id
            JOIN users du ON a.doctor_id = du.id
            WHERE a.id = $1
              AND (
                  ($2 IN ('Administrator', 'Recepsioniste'))
                  OR ($2 = 'Doktor' AND a.doctor_id = $3)
                  OR ($2 = 'Pacient' AND p.user_id = $3)
              )
        `, [id, normalizedRole, userId]);

        return result.rows[0] || null;
    }

    // Përditëson termin. Mjeku mund të përditësojë vetëm terminet e veta.
    async updateAppointment(
        id: number,
        data: AppointmentInput,
        userId: number,
        role?: string
    ) {
        const normalizedRole = this.normalizeRole(role);

        if (
            normalizedRole !== 'Administrator' &&
            normalizedRole !== 'Recepsioniste' &&
            normalizedRole !== 'Doktor'
        ) {
            throw new Error('ROLE_NOT_ALLOWED');
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const existing = await client.query(
                `SELECT * FROM appointments
                 WHERE id = $1
                 FOR UPDATE`,
                [id]
            );

            if (existing.rows.length === 0) {
                await client.query('ROLLBACK');
                return null;
            }

            if (
                normalizedRole === 'Doktor' &&
                existing.rows[0].doctor_id !== userId
            ) {
                await client.query('ROLLBACK');
                return null;
            }

            const doctorId = normalizedRole === 'Doktor'
                ? userId
                : Number(data.doctor_id);

           const patientId = normalizedRole === 'Doktor'
           ? existing.rows[0].patient_id
           : Number(data.patient_id);

            if (!patientId || !doctorId || !data.appointment_date) {
                throw new Error('MISSING_APPOINTMENT_DATA');
            }

            const doctorCheck = await client.query(
                'SELECT id FROM doctors WHERE user_id = $1',
                [doctorId]
            );

            if (doctorCheck.rows.length === 0) {
                throw new Error('DOCTOR_NOT_FOUND');
            }

            await client.query(
                'SELECT pg_advisory_xact_lock(hashtext($1))',
                [`${doctorId}:${data.appointment_date}`]
            );

            await this.checkAvailability(
                client,
                doctorId,
                data.appointment_date,
                id
            );

            const result = await client.query(
                `UPDATE appointments
                 SET patient_id = $1,
                     doctor_id = $2,
                     appointment_date = $3,
                     status = $4,
                     reason = $5,
                     service_id = $6
                 WHERE id = $7
                 RETURNING *`,
                [
                    patientId,
                    doctorId,
                    data.appointment_date,
                    data.status || 'Pending',
                    data.reason || null,
                    data.service_id || null,
                    id
                ]
            );

            await client.query('COMMIT');

            return result.rows[0] || null;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Fshin termin vetëm brenda kufijve të rolit.
    async deleteAppointment(
        id: number,
        userId?: number,
        role?: string
    ) {
        const normalizedRole = this.normalizeRole(role);

        if (userId === undefined) {
            return null;
        }

        let query = '';
        let values: number[] = [];

        if (
            normalizedRole === 'Administrator' ||
            normalizedRole === 'Recepsioniste'
        ) {
            query = 'DELETE FROM appointments WHERE id = $1 RETURNING *';
            values = [id];
        } else if (normalizedRole === 'Pacient') {
            query = `
                DELETE FROM appointments
                WHERE id = $1
                  AND patient_id = (
                      SELECT id FROM patients WHERE user_id = $2
                  )
                RETURNING *
            `;
            values = [id, userId];
        } else {
            return null;
        }

        const result = await pool.query(query, values);

        return result.rows[0] || null;
    }
}