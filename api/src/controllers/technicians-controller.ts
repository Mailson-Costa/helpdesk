import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { publicUser } from "../utils/serializers";
import { DEFAULT_AVAILABILITY, hourSchemaRegex } from "../utils/availability";
import {
  createUserSchema, updateUserSchema, idParamSchema,
  ensureEmailIsFree, findUserWithRole, hashPassword,
} from "./users-helpers";

const availabilitySchema = z
  .array(z.string().regex(hourSchemaRegex, "Use o formato HH:00"))
  .transform((hours) => [...new Set(hours)].sort());

export class TechniciansController {
  // Admin cria o técnico com uma senha provisória
  async create(req: Request, res: Response) {
    const data = createUserSchema
      .extend({ availability: availabilitySchema.optional() })
      .parse(req.body);
    await ensureEmailIsFree(data.email);

    const technician = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: await hashPassword(data.password),
        role: "TECHNICIAN",
        availability: data.availability ?? DEFAULT_AVAILABILITY,
        mustChangePassword: true,
      },
    });
    return res.status(201).json(publicUser(technician));
  }

  async index(_req: Request, res: Response) {
    const technicians = await prisma.user.findMany({
      where: { role: "TECHNICIAN" },
      orderBy: { name: "asc" },
    });
    return res.json(technicians.map(publicUser));
  }

  async show(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    ensureAdminOrSelf(req, id);
    const technician = await findUserWithRole(id, "TECHNICIAN");
    return res.json(publicUser(technician));
  }

  // Admin ou o próprio técnico editam nome e e-mail
  async update(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    ensureAdminOrSelf(req, id);
    const data = updateUserSchema.parse(req.body);
    await findUserWithRole(id, "TECHNICIAN");
    if (data.email) await ensureEmailIsFree(data.email, id);

    const technician = await prisma.user.update({ where: { id }, data });
    return res.json(publicUser(technician));
  }

  // Só o admin altera os horários de disponibilidade
  async updateAvailability(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const { availability } = z.object({ availability: availabilitySchema }).parse(req.body);
    await findUserWithRole(id, "TECHNICIAN");

    const technician = await prisma.user.update({ where: { id }, data: { availability } });
    return res.json(publicUser(technician));
  }
}

function ensureAdminOrSelf(req: Request, id: string) {
  if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
    throw new AppError("Acesso não permitido", 403);
  }
}
