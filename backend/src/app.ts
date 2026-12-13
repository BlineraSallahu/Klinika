import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/db";

import authRoutes from "./routes/authRoutes";
import patientRoutes from "./routes/patientRoutes";
import userRoutes from "./routes/userRoutes";
import serviceRoutes from "./routes/serviceRoutes";
import appointmentRoutes from "./routes/appointmentRoutes";
import doctorRoutes from "./routes/doctorRoutes";
import medicalRecordRoutes from "./routes/medicalRecordRoutes";
import prescriptionRoutes from "./routes/prescriptionRoutes";
import invoiceRoutes from "./routes/invoiceRoutes";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rrugët kryesore
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/invoices", invoiceRoutes);

// Testimi i serverit
app.get("/", (req, res) => {
  res.send("Backend i klinikës është duke funksionuar!");
});

// Testimi i lidhjes me PostgreSQL
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.status(200).json({
      message: "Lidhja me PostgreSQL u realizua me sukses!",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error("Gabim në databazë:", error);
    res.status(500).json({
      message: "Lidhja me databazën dështoi!"
    });
  }
});

export default app;

