import { Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";

export const getAllDoctors = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, first_name, last_name, email, phone, specialization, license_number
       FROM doctors
       ORDER BY id ASC`
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së mjekëve:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const getDoctorById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT id, user_id, first_name, last_name, email, phone, specialization, license_number
       FROM doctors WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mjeku nuk u gjet!" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjatë marrjes së mjekut:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const addDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { user_id, first_name, last_name, email, phone, specialization, license_number } = req.body;

    if (!first_name || !last_name || !specialization || !license_number) {
      return res.status(400).json({
        message: "Emri, mbiemri, specializimi dhe numri i licencës janë të detyrueshëm!"
      });
    }

    const result = await pool.query(
      `INSERT INTO doctors (user_id, first_name, last_name, email, phone, specialization, license_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [user_id || null, first_name.trim(), last_name.trim(), email || null, phone || null, specialization.trim(), license_number.trim()]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Ky numër i licencës ekziston tashmë!" });
    }
    console.error("Gabim gjatë shtimit të mjekut:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const updateDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, specialization, license_number } = req.body;

    const result = await pool.query(
      `UPDATE doctors
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           specialization = COALESCE($5, specialization),
           license_number = COALESCE($6, license_number)
       WHERE id = $7
       RETURNING *`,
      [first_name, last_name, email, phone, specialization, license_number, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mjeku nuk u gjet!" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Ky numër i licencës ekziston tashmë!" });
    }
    console.error("Gabim gjatë përditësimit të mjekut:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const deleteDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM doctors WHERE id = $1 RETURNING id", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mjeku nuk u gjet!" });
    }
    return res.status(200).json({ message: "Mjeku u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjatë fshirjes së mjekut:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};
