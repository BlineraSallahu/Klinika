
import { Response } from "express";
import bcrypt from "bcryptjs";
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
  const {
    first_name,
    last_name,
    email,
    password,
    phone,
    specialization,
    license_number
  } = req.body;

  if (
    !first_name?.trim() ||
    !last_name?.trim() ||
    !email?.trim() ||
    !password ||
    !specialization?.trim() ||
    !license_number?.trim()
  ) {
    return res.status(400).json({
      message: "Të gjitha fushat e detyrueshme duhet të plotësohen!"
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Fjalëkalimi duhet të ketë së paku 8 karaktere!"
    });
  }

  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await client.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(409).json({
        message: "Ky email është i regjistruar tashmë!"
      });
    }

    const roleResult = await client.query(
      "SELECT id FROM roles WHERE name = 'Doctor' LIMIT 1"
    );

    if (roleResult.rows.length === 0) {
      throw new Error("Roli Doctor nuk u gjet në databazë!");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userResult = await client.query(
      `INSERT INTO users
       (first_name, last_name, email, password_hash, phone, role_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, first_name, last_name, email`,
      [
        first_name.trim(),
        last_name.trim(),
        normalizedEmail,
        passwordHash,
        phone?.trim() || null,
        roleResult.rows[0].id
      ]
    );

    const newUser = userResult.rows[0];

    const doctorResult = await client.query(
      `INSERT INTO doctors
       (user_id, first_name, last_name, email, phone, specialization, license_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, user_id, first_name, last_name, email, phone, specialization, license_number`,
      [
        newUser.id,
        first_name.trim(),
        last_name.trim(),
        normalizedEmail,
        phone?.trim() || null,
        specialization.trim(),
        license_number.trim()
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      message: "Mjeku dhe llogaria e tij u krijuan me sukses!",
      doctor: doctorResult.rows[0],
      user: newUser
    });

  } catch (error: any) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email-i ose numri i licencës ekziston tashmë!"
      });
    }

    console.error("Gabim gjatë shtimit të mjekut:", error);

    return res.status(500).json({
      message: "Gabim gjatë krijimit të mjekut dhe llogarisë!"
    });
  } finally {
    client.release();
  }
};


export const updateDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const role = req.user?.role?.toLowerCase();

    const isAdmin = role === "admin" || role === "administrator";
    const isDoctor = role === "doctor" || role === "doktor";

    if (!isAdmin && !isDoctor) {
      return res.status(403).json({
        message: "Nuk keni leje për këtë veprim!"
      });
    }

    const {
      first_name,
      last_name,
      email,
      phone,
      specialization,
      license_number
    } = req.body;

    const result = await pool.query(
      `UPDATE doctors
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           specialization = COALESCE($5, specialization),
           license_number = COALESCE($6, license_number)
       WHERE id = $7
         AND ($8 = TRUE OR user_id = $9)
       RETURNING *`,
      [
        first_name,
        last_name,
        email,
        phone,
        specialization,
        license_number,
        id,
        isAdmin,
        userId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Mjeku nuk u gjet ose nuk keni leje për ta ndryshuar!"
      });
    }

    return res.status(200).json(result.rows[0]);

  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Ky numër i licencës ekziston tashmë!"
      });
    }

    console.error("Gabim gjatë përditësimit të mjekut:", error);

    return res.status(500).json({
      message: "Gabim në server!"
    });
  }
};

export const deleteDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM doctors WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Mjeku nuk u gjet!" });
    }

    return res.status(200).json({ message: "Mjeku u fshi me sukses!" });
  } catch (error) {
    console.error("Gabim gjatë fshirjes së mjekut:", error);
    return res.status(500).json({ message: "Gabim në server!" });
  }
};

