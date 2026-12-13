import { Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";

export const getAllMedicalRecords = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT 
         mr.id,
         mr.appointment_id,
         mr.patient_id,
         mr.doctor_id,
         mr.diagnosis,
         mr.prescription,
         mr.notes,
         mr.created_at,
         p.first_name AS patient_first_name,
         p.last_name AS patient_last_name,
         u.first_name AS doctor_first_name,
         u.last_name AS doctor_last_name
       FROM medical_records mr
       LEFT JOIN patients p ON mr.patient_id = p.id
       LEFT JOIN users u ON mr.doctor_id = u.id
       ORDER BY mr.created_at DESC`
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së kartelave mjekësore:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const getMedicalRecordsByPatient = async (req: AuthRequest, res: Response) => {
  try {
    const { patientId } = req.params;
    const result = await pool.query(
      `SELECT 
         mr.*,
         u.first_name AS doctor_first_name,
         u.last_name AS doctor_last_name
       FROM medical_records mr
       LEFT JOIN users u ON mr.doctor_id = u.id
       WHERE mr.patient_id = $1
       ORDER BY mr.created_at DESC`,
      [patientId]
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së kartelave të pacientit:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const addMedicalRecord = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = req.body.doctor_id || req.user?.userId;
    const { appointment_id, patient_id, diagnosis, prescription, notes } = req.body;

    if (!patient_id || !diagnosis) {
      return res.status(400).json({
        message: "Pacienti (patient_id) dhe diagnoza (diagnosis) janë të detyrueshme!"
      });
    }

    const result = await pool.query(
      `INSERT INTO medical_records (appointment_id, patient_id, doctor_id, diagnosis, prescription, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [appointment_id || null, patient_id, doctorId, diagnosis.trim(), prescription || null, notes || null]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjatë shtimit të kartelës mjekësore:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const updateMedicalRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { diagnosis, prescription, notes } = req.body;

    const result = await pool.query(
      `UPDATE medical_records
       SET diagnosis = COALESCE($1, diagnosis),
           prescription = COALESCE($2, prescription),
           notes = COALESCE($3, notes)
       WHERE id = $4
       RETURNING *`,
      [diagnosis, prescription, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Kartela mjekësore nuk u gjet!" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjatë përditësimit të kartelës:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const deleteMedicalRecord = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM medical_records WHERE id = $1 RETURNING id", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Kartela mjekësore nuk u gjet!" });
    }
    return res.status(200).json({ message: "Kartela mjekësore u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjatë fshirjes së kartelës:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};
