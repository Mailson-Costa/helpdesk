import { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
import { AppError } from "../utils/app-error";

// Autorização por perfil: só deixa passar os papéis informados
export function verifyRole(roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError("Acesso não permitido", 403);
    }
    return next();
  };
}
