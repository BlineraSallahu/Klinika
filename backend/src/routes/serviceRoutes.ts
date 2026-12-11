

import { Router } from "express";
import {
  getAllServices,
  addService,
  updateService,
  deleteService
} from "../controllers/serviceController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get("/", verifyToken, getAllServices);
router.post("/", verifyToken, authorizeRoles("Administrator"), addService);
router.put("/:id", verifyToken, authorizeRoles("Administrator"), updateService);
router.delete("/:id", verifyToken, authorizeRoles("Administrator"), deleteService);

export default router;
