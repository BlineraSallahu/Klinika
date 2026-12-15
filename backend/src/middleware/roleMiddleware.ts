
import { Response, NextFunction } from "express";
import { AuthRequest } from "./authMiddleware";

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const roleMap: Record<string, string> = {
      Admin: "Administrator",
      Doctor: "Doktor",
      Receptionist: "Recepsioniste",
      Patient: "Pacient"
    };

    const userRole = req.user?.role;
    const normalizedRole = userRole
      ? roleMap[userRole] || userRole
      : "";

    if (!normalizedRole || !allowedRoles.includes(normalizedRole)) {
      return res.status(403).json({
        message: "Nuk keni leje (autorizim) për të kryer këtë veprim!"
      });
    }

    next();
  };
};

