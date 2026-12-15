import { Router } from "express";
import { getAllUsers, getDoctors, deleteUser } from "../controllers/userController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get("/", verifyToken, authorizeRoles("Administrator"), getAllUsers);
router.get("/doctors", verifyToken, getDoctors);
router.delete("/doctors/:id", verifyToken, authorizeRoles("Administrator"), deleteUser);
router.delete("/:id", verifyToken, authorizeRoles("Administrator"), deleteUser);

export default router;

