import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { publicUser } from "../utils/serializers";
import {
  createUserSchema, updateUserSchema, idParamSchema,
  ensureEmailIsFree, findUserWithRole, hashPassword,
} from "./users-helpers";

export class ClientsController {
  // Cadastro público: qualquer pessoa pode criar sua conta de cliente
  async create(req: Request, res: Response) {
    const data = createUserSchema.parse(req.body);
    await ensureEmailIsFree(data.email);

    const client = await prisma.user.create({
      data: { ...data, password: await hashPassword(data.password), role: "CLIENT" },
    });
    return res.status(201).json(publicUser(client));
  }

  async index(_req: Request, res: Response) {
    const clients = await prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { name: "asc" } });
    return res.json(clients.map(publicUser));
  }

  async update(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    ensureAdminOrSelf(req, id);
    const data = updateUserSchema.parse(req.body);
    await findUserWithRole(id, "CLIENT");
    if (data.email) await ensureEmailIsFree(data.email, id);

    const client = await prisma.user.update({ where: { id }, data });
    return res.json(publicUser(client));
  }

  // Excluir o cliente apaga todos os chamados dele (onDelete: Cascade)
  async delete(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    ensureAdminOrSelf(req, id);
    await findUserWithRole(id, "CLIENT");

    await prisma.user.delete({ where: { id } });
    return res.status(204).send();
  }
}

function ensureAdminOrSelf(req: Request, id: string) {
  if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
    throw new AppError("Acesso não permitido", 403);
  }
}
