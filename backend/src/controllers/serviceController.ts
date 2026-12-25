
import { Request, Response } from "express";
import pool from "../config/db";

export const getAllServices = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      "SELECT id, name, description, price, created_at FROM services ORDER BY id ASC"
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gabim gjate marrjes se sherbimeve:", error);
    return res.status(500).json({ message: "Gabim ne server!" });
  }
};

export const addService = async (req: Request, res: Response) => {
  try {
    const { name, description, price } = req.body;

    if (!name || price === undefined || price === null || price === "") {
      return res.status(400).json({ message: "Emri dhe cmimi jane te detyrueshem!" });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: "Cmimi duhet te jete numer pozitiv!" });
    }

    const result = await pool.query(
      `INSERT INTO services (name, description, price)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, price, created_at`,
      [name.trim(), description || null, parsedPrice]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjate shtimit te sherbimit:", error);
    return res.status(500).json({ message: "Gabim ne server!" });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
  const id = Number(req.params.id);
const { name, description, price } = req.body;

if (!Number.isInteger(id) || id <= 0) {
  return res.status(400).json({
    message: "ID e pavlefshme!"
  });
}

    if (!name || price === undefined || price === null || price === "") {
      return res.status(400).json({ message: "Emri dhe cmimi jane te detyrueshem!" });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: "Cmimi duhet te jete numer pozitiv!" });
    }

    const result = await pool.query(
      `UPDATE services
       SET name = $1, description = $2, price = $3
       WHERE id = $4
       RETURNING id, name, description, price, created_at`,
      [name.trim(), description || null, parsedPrice, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Sherbimi nuk u gjet!" });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gabim gjate perditesimit te sherbimit:", error);
    return res.status(500).json({ message: "Gabim ne server!" });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
   const id = Number(req.params.id);

if (!Number.isInteger(id) || id <= 0) {
  return res.status(400).json({
    message: "ID e pavlefshme!"
  });
}

const result = await pool.query(
  "DELETE FROM services WHERE id = $1 RETURNING id",
  [id]
);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Sherbimi nuk u gjet!" });
    }

    return res.status(200).json({ message: "Sherbimi u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjate fshirjes se sherbimit:", error);
    return res.status(500).json({
      message: "Sherbimi nuk mund te fshihet. Mund te jete ne perdorim!"
    });
  }
};
