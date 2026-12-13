import { Router } from "express";
import {
  getAllMedicalRecords,
  getMedicalRecordsByPatient,
  addMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord
} from "../controllers/medicalRecordController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get("/", verifyToken, getAllMedicalRecords);
router.get("/patient/:patientId", verifyToken, getMedicalRecordsByPatient);
router.post("/", verifyToken, authorizeRoles("Administrator", "Doktor"), addMedicalRecord);
router.put("/:id", verifyToken, authorizeRoles("Administrator", "Doktor"), updateMedicalRecord);
router.delete("/:id", verifyToken, authorizeRoles("Administrator", "Doktor"), deleteMedicalRecord);

export default router;
