import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { publicUser } from "../utils/serializers";
import {
  createUserSchema, updateUserSchema, idParamSchema,
  ensureEmailIsFree, findUserWithRole, hashPassword,
} from "./users-helpers";

export class AdminsController {
  async create(req: Request, res: Response) {
    const data = createUserSchema.parse(req.body);
    await ensureEmailIsFree(data.email);

    const admin = await prisma.user.create({
      data: { ...data, password: await hashPassword(data.password), role: "ADMIN" },
    });
    return res.status(201).json(publicUser(admin));
  }

  async index(_req: Request, res: Response) {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, orderBy: { name: "asc" } });
    return res.json(admins.map(publicUser));
  }

  async update(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const data = updateUserSchema.parse(req.body);
    await findUserWithRole(id, "ADMIN");
    if (data.email) await ensureEmailIsFree(data.email, id);

    const admin = await prisma.user.update({ where: { id }, data });
    return res.json(publicUser(admin));
  }

  async delete(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await findUserWithRole(id, "ADMIN");

    const total = await prisma.user.count({ where: { role: "ADMIN" } });
    if (total <= 1) throw new AppError("O sistema precisa ter pelo menos um admin");

    await prisma.user.delete({ where: { id } });
    return res.status(204).send();
  }
}
