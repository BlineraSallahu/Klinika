import { Request, Response } from "express";
import pool from "../config/db";

// GET /api/users - Merr të gjithë përdoruesit (për Administratorin)
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT 
         u.id, 
         u.first_name, 
         u.last_name, 
         u.email, 
         r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       ORDER BY u.id ASC`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së përdoruesve:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

// GET /api/users/doctors - Merr vetëm doktorët (për të zgjedhur doktorin gjatë rezervimit)
export const getDoctors = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT 
         u.id, 
         u.first_name, 
         u.last_name, 
         u.email
       FROM users u
       JOIN roles r ON u.role_id = r.id
      WHERE LOWER(r.name) IN ('doctor', 'doktor')
       ORDER BY u.first_name ASC`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së doktorëve:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

// DELETE /api/users/:id - Fshi një përdorues (vetëm Administratori)
export const deleteUser = async (req: Request, res: Response) => {
  try {
   const id = Number(req.params.id);

if (!Number.isInteger(id) || id <= 0) {
  return res.status(400).json({
    message: "ID e pavlefshme!"
  });
}

const result = await pool.query(
  "DELETE FROM users WHERE id = $1 RETURNING id",
  [id]
);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Përdoruesi nuk u gjet!" });
    }

    return res.status(200).json({ message: "Përdoruesi u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjatë fshirjes së përdoruesit:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};
