import { Router } from "express";
import {
  getAllPrescriptions,
  addPrescription,
  deletePrescription
} from "../controllers/prescriptionController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get(
  "/",
  verifyToken,
  authorizeRoles("Administrator", "Doktor", "Pacient"),
  getAllPrescriptions
);
router.post("/", verifyToken, authorizeRoles("Administrator", "Doktor"), addPrescription);
router.delete("/:id", verifyToken, authorizeRoles("Administrator"), deletePrescription);

export default router;
