
import { Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";


export const getAllPrescriptions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    const roleMap: Record<string, string> = {
      Admin: "Administrator",
      Doctor: "Doktor",
      Receptionist: "Recepsioniste",
      Patient: "Pacient"
    };

    const normalizedRole = role
      ? roleMap[role] || role
      : "";

    const allowedRoles = [
     "Administrator",
     "Doktor",
     "Pacient"
    ];

    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(403).json({
        message: "Nuk keni leje për t'i parë recetat!"
      });
    }

    if (!userId) {
      return res.status(401).json({
        message: "Përdoruesi nuk u identifikua!"
      });
    }

    let whereClause = "";
    let params: number[] = [];

    if (normalizedRole === "Pacient") {
      whereClause = "WHERE p.user_id = $1";
      params = [userId];
    } else if (normalizedRole === "Doktor") {
      whereClause = `
        WHERE pr.doctor_id = (
          SELECT id
          FROM doctors
          WHERE user_id = $1
          LIMIT 1
        )
      `;
      params = [userId];
    }

    const query = `
      SELECT
        pr.id,
        pr.patient_id,
        pr.doctor_id,
        COALESCE(
          u.first_name || ' ' || u.last_name,
          'Pacient #' || pr.patient_id
        ) AS patient,
        SPLIT_PART(pr.medication_details, ' - ', 1) AS medicine,
        NULLIF(SPLIT_PART(pr.medication_details, ' - ', 2), '') AS dosage,
        pr.medication_details,
        pr.instructions,
        pr.issued_date,
        d.first_name AS doctor_first_name,
        d.last_name AS doctor_last_name
      FROM prescriptions pr
      LEFT JOIN patients p ON pr.patient_id = p.id
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN doctors d ON pr.doctor_id = d.id
      ${whereClause}
      ORDER BY pr.issued_date DESC
    `;

    const result = await pool.query(query, params);

    return res.status(200).json(result.rows);

  } catch (error) {
    console.error("Gabim gjatë marrjes së recetave:", error);
    return res.status(500).json({
      message: "Gabim në server!"
    });
  }
};



export const addPrescription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    const normalizedRole =
      role === "Admin" ? "Administrator" :
      role === "Doctor" ? "Doktor" :
      role;

    const {
      patient_id,
      patient,
      medicine,
      dosage,
      medication_details,
      instructions
    } = req.body;

    let doctorId: number | null = null;

    if (normalizedRole === "Doktor") {
      const docResult = await pool.query(
        "SELECT id FROM doctors WHERE user_id = $1 LIMIT 1",
        [userId]
      );

      if (docResult.rows.length === 0) {
        return res.status(403).json({
          message: "Profili i doktorit nuk u gjet!"
        });
      }

      doctorId = docResult.rows[0].id;
    }

    let resolvedPatientId = patient_id ? Number(patient_id) : null;

    if (!resolvedPatientId && patient) {
      const patResult = await pool.query(
        `SELECT p.id
         FROM patients p
         INNER JOIN users u ON p.user_id = u.id
         WHERE LOWER(u.first_name || ' ' || u.last_name) = LOWER($1)
         LIMIT 1`,
        [patient.trim()]
      );

      if (patResult.rows.length > 0) {
        resolvedPatientId = patResult.rows[0].id;
      }
    }

    if (!resolvedPatientId || !Number.isInteger(resolvedPatientId)) {
      return res.status(400).json({
        message: "Pacienti nuk u gjet! Ju lutem zgjidhni një pacient ekzistues."
      });
    }

    if (normalizedRole === "Doktor") {
      const patientCheck = await pool.query(
        `SELECT 1
         FROM appointments
         WHERE patient_id = $1
           AND doctor_id = $2
         LIMIT 1`,
        [resolvedPatientId, userId]
      );

      if (patientCheck.rows.length === 0) {
        return res.status(403).json({
          message: "Nuk keni leje të krijoni recetë për këtë pacient!"
        });
      }
    }

    const medDetails = (
      medication_details ||
      (dosage ? `${medicine || ""} - ${dosage}` : medicine || "")
    ).trim();

    if (!medDetails) {
      return res.status(400).json({
        message: "Emri i barit është i detyrueshëm!"
      });
    }

    const insertResult = await pool.query(
      `INSERT INTO prescriptions
       (patient_id, doctor_id, medication_details, instructions)
       VALUES ($1, $2, $3, $4)
       RETURNING id, patient_id, doctor_id, medication_details, instructions, issued_date`,
      [
        resolvedPatientId,
        doctorId,
        medDetails,
        instructions || null
      ]
    );

    return res.status(201).json({
      message: "Receta u shtua me sukses!",
      prescription: insertResult.rows[0]
    });

  } catch (error) {
    console.error("Gabim gjatë shtimit të recetës:", error);
    return res.status(500).json({
      message: "Gabim në server!"
    });
  }
};

export const deletePrescription = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM prescriptions WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Receta nuk u gjet!"
      });
    }

    return res.status(200).json({
      message: "Receta u fshi me sukses!"
    });

  } catch (error) {
    console.error("Gabim gjatë fshirjes së recetës:", error);
    return res.status(500).json({
      message: "Gabim në server!"
    });
  }
};
