import { Request, Response } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { publicUser } from "../utils/serializers";
import { UPLOADS_FOLDER } from "../config/upload";
import { hashPassword } from "./users-helpers";

export class ProfileController {
  async show(req: Request, res: Response) {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    return res.json(publicUser(user));
  }

  // Troca de senha (o técnico usa no primeiro acesso)
  async updatePassword(req: Request, res: Response) {
    const { currentPassword, newPassword } = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(6, "A nova senha precisa ter pelo menos 6 caracteres"),
      })
      .parse(req.body);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      throw new AppError("Senha atual incorreta", 401);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { password: await hashPassword(newPassword), mustChangePassword: false },
    });
    return res.status(204).send();
  }

  // Upload da foto de perfil (técnico e cliente)
  async updateAvatar(req: Request, res: Response) {
    if (!req.file) throw new AppError("Envie uma imagem no campo 'avatar'");

    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    if (user.avatar) {
      await fs.rm(path.join(UPLOADS_FOLDER, user.avatar), { force: true });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { avatar: req.file.filename },
    });
    return res.json(publicUser(updated));
  }
}
