
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import pool from '../config/db';
import { Patient, PatientInput } from '../models/patient.model';

const SELECT_PATIENT = `
    SELECT
        p.id,
        p.user_id,
        u.first_name AS emri,
        u.last_name AS mbiemri,
        u.email,
        u.phone AS telefoni,
        p.personal_number,
        TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
        p.gender,
        p.address,
        p.blood_group,
        p.created_at
    FROM patients p
    LEFT JOIN users u ON u.id = p.user_id
`;

export class PatientService {
    // Merr te gjithe pacientet
    async getAllPatients(): Promise<Patient[]> {
        const result = await pool.query(
            `${SELECT_PATIENT} ORDER BY p.id ASC`
        );
        return result.rows;
    }

    // Merr vetem pacientet qe kane termine me mjekun perkates
    async getPatientsForDoctor(userId: number): Promise<Patient[]> {
        const result = await pool.query(
            `${SELECT_PATIENT}
             INNER JOIN appointments a ON a.patient_id = p.id
             WHERE a.doctor_id = $1
             GROUP BY
                p.id, p.user_id, u.first_name, u.last_name,
                u.email, u.phone, p.personal_number,
                p.date_of_birth, p.gender, p.address,
                p.blood_group, p.created_at
             ORDER BY p.id ASC`,
            [userId]
        );

        return result.rows;
    }

    async getPatientById(id: string): Promise<Patient | null> {
        const result = await pool.query(
            `${SELECT_PATIENT} WHERE p.id = $1`,
            [id]
        );
        return result.rows[0] ?? null;
    }

    // Shton nje pacient te ri
    async createPatient(data: PatientInput): Promise<Patient> {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const role = await client.query(
                "SELECT id FROM roles WHERE name = 'Patient' LIMIT 1"
            );

            if (role.rows.length === 0) {
                throw new Error("Roli 'Patient' nuk u gjet ne databaze!");
            }

            const email = data.email?.trim()
                || `pacient.${data.personal_number.trim()}@klinika.local`;

            const passwordHash = await bcrypt.hash(
                crypto.randomBytes(16).toString('hex'),
                10
            );

            const user = await client.query(
                `INSERT INTO users
                    (first_name, last_name, email, password_hash, phone, role_id)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING id`,
                [
                    data.emri.trim(),
                    data.mbiemri.trim(),
                    email,
                    passwordHash,
                    data.telefoni || null,
                    role.rows[0].id
                ]
            );

            const patient = await client.query(
                `INSERT INTO patients
                    (user_id, personal_number, date_of_birth, gender, address, blood_group)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING id`,
                [
                    user.rows[0].id,
                    data.personal_number.trim(),
                    data.date_of_birth,
                    data.gender || null,
                    data.address || null,
                    data.blood_group || null
                ]
            );

            await client.query('COMMIT');

            return (await this.getPatientById(
                String(patient.rows[0].id)
            ))!;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Perditeson nje pacient
    async updatePatient(
        id: string,
        data: Partial<PatientInput>
    ): Promise<Patient | null> {
        const existing = await this.getPatientById(id);

        if (!existing) {
            return null;
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            if (existing.user_id) {
                await client.query(
                    `UPDATE users SET
                        first_name = COALESCE($1, first_name),
                        last_name = COALESCE($2, last_name),
                        email = COALESCE($3, email),
                        phone = COALESCE($4, phone)
                     WHERE id = $5`,
                    [
                        data.emri ?? null,
                        data.mbiemri ?? null,
                        data.email ?? null,
                        data.telefoni ?? null,
                        existing.user_id
                    ]
                );
            }

            await client.query(
                `UPDATE patients SET
                    personal_number = COALESCE($1, personal_number),
                    date_of_birth = COALESCE($2, date_of_birth),
                    gender = COALESCE($3, gender),
                    address = COALESCE($4, address),
                    blood_group = COALESCE($5, blood_group)
                 WHERE id = $6`,
                [
                    data.personal_number ?? null,
                    data.date_of_birth ?? null,
                    data.gender ?? null,
                    data.address ?? null,
                    data.blood_group ?? null,
                    id
                ]
            );

            await client.query('COMMIT');
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }

        return this.getPatientById(id);
    }

    // Fshin nje pacient
    async deletePatient(id: string): Promise<boolean> {
        const existing = await this.getPatientById(id);

        if (!existing) {
            return false;
        }

        if (existing.user_id) {
            await pool.query('DELETE FROM patients WHERE id = $1', [id]);
            await pool.query('DELETE FROM users WHERE id = $1', [existing.user_id]);
        } else {
            await pool.query('DELETE FROM patients WHERE id = $1', [id]);
        }

        return true;
    }

    async getPatientByUserId(userId: number): Promise<Patient | null> {
        const result = await pool.query(
            `${SELECT_PATIENT} WHERE p.user_id = $1`,
            [userId]
        );

        return result.rows[0] ?? null;
    }
}
