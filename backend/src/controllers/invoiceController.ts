import { Response } from "express";
import pool from "../config/db";
import { AuthRequest } from "../middleware/authMiddleware";

export const getAllInvoices = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT 
         i.id,
         i.patient_id,
         i.appointment_id,
         i.total_amount,
         i.payment_status,
         i.issued_date,
         p.first_name AS patient_first_name,
         p.last_name AS patient_last_name
       FROM invoices i
       LEFT JOIN patients p ON i.patient_id = p.id
       ORDER BY i.issued_date DESC`
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjatë marrjes së faturave:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const addInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const { patient_id, appointment_id, total_amount, payment_status } = req.body;

    if (!patient_id || total_amount === undefined || total_amount === null) {
      return res.status(400).json({
        message: "Pacienti (patient_id) dhe shuma totale (total_amount) janë të detyrueshme!"
      });
    }

    const result = await pool.query(
      `INSERT INTO invoices (patient_id, appointment_id, total_amount, payment_status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [patient_id, appointment_id || null, Number(total_amount), payment_status || "Pa paguar"]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjatë krijimit të faturës:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const updateInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { total_amount, payment_status } = req.body;

    const result = await pool.query(
      `UPDATE invoices
       SET total_amount = COALESCE($1, total_amount),
           payment_status = COALESCE($2, payment_status)
       WHERE id = $3
       RETURNING *`,
      [total_amount !== undefined ? Number(total_amount) : null, payment_status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Fatura nuk u gjet!" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjatë përditësimit të faturës:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

export const deleteInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM invoices WHERE id = $1 RETURNING id", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Fatura nuk u gjet!" });
    }
    return res.status(200).json({ message: "Fatura u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjatë fshirjes së faturës:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};
