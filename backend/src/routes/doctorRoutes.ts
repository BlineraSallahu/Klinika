import { Router } from "express";
import {
  getAllDoctors,
  getDoctorById,
  addDoctor,
  updateDoctor,
  deleteDoctor
} from "../controllers/doctorController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get("/", verifyToken, getAllDoctors);
router.get("/:id", verifyToken, getDoctorById);
router.post("/", verifyToken, authorizeRoles("Administrator"), addDoctor);
router.put("/:id", verifyToken, authorizeRoles("Administrator", "Doktor"), updateDoctor);
router.delete("/:id", verifyToken, authorizeRoles("Administrator"), deleteDoctor);

export default router;
