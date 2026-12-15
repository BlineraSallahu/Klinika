import pool from '../config/db';
import { AppointmentInput } from '../models/appointment.model';

export class AppointmentService {

    // Merr te gjitha terminet
    async getAllAppointments(userId?: number) {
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
            WHERE ($1::integer IS NULL OR p.user_id = $1)
            ORDER BY a.appointment_date DESC
        `, [userId ?? null]);

        return result.rows;
    }

    // Shton nje termin te ri
    async createAppointment(data: AppointmentInput) {
        const result = await pool.query(
            `INSERT INTO appointments
                (patient_id, doctor_id, appointment_date, status, reason, service_id)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                data.patient_id,
                data.doctor_id,
                data.appointment_date,
                data.status || 'Pending',
                data.reason || null,
                data.service_id || null
            ]
        );

        return result.rows[0];
    }

    // Merr nje termin sipas ID-se
    async getAppointmentById(id: number) {
        const result = await pool.query(
            'SELECT * FROM appointments WHERE id = $1',
            [id]
        );

        return result.rows[0] || null;
    }

    // Perditeson nje termin
    async updateAppointment(id: number, data: AppointmentInput) {
        const result = await pool.query(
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
                data.patient_id,
                data.doctor_id,
                data.appointment_date,
                data.status || 'Pending',
                data.reason || null,
                data.service_id || null,
                id
            ]
        );

        return result.rows[0] || null;
    }

    // Fshin nje termin
    async deleteAppointment(id: number, userId?: number, role?: string) {
        let query = 'DELETE FROM appointments WHERE id = $1';
        const values: number[] = [id];

        if (role === 'Pacient') {
            if (userId === undefined) {
                return null;
            }

            query += ' AND patient_id = (SELECT id FROM patients WHERE user_id = $2)';
            values.push(userId);
        }

        query += ' RETURNING *';

        const result = await pool.query(query, values);

        return result.rows[0] || null;
    }

    // Krijon termin per pacientin e kycur
    async createAppointmentForUser(
        userId: number,
        data: {
            doctor_id: number;
            appointment_date: string;
            service_id?: number | null;
            reason?: string;
        }
    ) {
        const patient = await pool.query(
            'SELECT id FROM patients WHERE user_id = $1',
            [userId]
        );

        if (patient.rows.length === 0) {
            throw new Error('Nuk u gjet profili i pacientit.');
        }

        const result = await pool.query(
            `INSERT INTO appointments
                (patient_id, doctor_id, appointment_date, status, reason, service_id)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                patient.rows[0].id,
                data.doctor_id,
                data.appointment_date,
                'Pending',
                data.reason || null,
                data.service_id || null
            ]
        );

        return result.rows[0];
    }
}
