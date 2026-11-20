import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

interface TokenPayload {
  sub: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: Role };
    }
  }
}

export function ensureAuthenticated(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Token não informado", 401);
  }

  try {
    const { sub, role } = jwt.verify(header.slice(7), env.JWT_SECRET) as TokenPayload;
    req.user = { id: sub, role };
    return next();
  } catch {
    throw new AppError("Token inválido", 401);
  }
}
