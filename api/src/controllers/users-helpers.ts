import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto"),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres"),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
});

export const idParamSchema = z.object({ id: z.string().uuid() });

export async function ensureEmailIsFree(email: string, ignoreUserId?: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== ignoreUserId) {
    throw new AppError("Já existe uma conta com este e-mail", 409);
  }
}

export async function findUserWithRole(id: string, role: Role) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== role) {
    throw new AppError("Usuário não encontrado", 404);
  }
  return user;
}

export function hashPassword(password: string) {
  return bcrypt.hash(password, 8);
}
