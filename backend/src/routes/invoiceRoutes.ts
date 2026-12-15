import { Router } from "express";
import {
  getAllInvoices,
  addInvoice,
  updateInvoice,
  deleteInvoice
} from "../controllers/invoiceController";
import { verifyToken } from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get("/", verifyToken, getAllInvoices);
router.post("/", verifyToken, authorizeRoles("Administrator", "Recepsioniste"), addInvoice);
router.put("/:id", verifyToken, authorizeRoles("Administrator", "Recepsioniste"), updateInvoice);
router.delete("/:id", verifyToken, authorizeRoles("Administrator"), deleteInvoice);

export default router;
