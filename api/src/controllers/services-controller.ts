import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";

const serviceSchema = z.object({
  title: z.string().trim().min(2, "Título muito curto"),
  price: z.coerce.number().positive("O valor deve ser maior que zero"),
});
const idParamSchema = z.object({ id: z.string().uuid() });

const format = (s: { price: unknown }) => ({ ...s, price: Number(s.price) });

export class ServicesController {
  async create(req: Request, res: Response) {
    const data = serviceSchema.parse(req.body);
    const service = await prisma.service.create({ data });
    return res.status(201).json(format(service));
  }

  // Admin vê todos; técnico e cliente só veem os ativos
  async index(req: Request, res: Response) {
    const services = await prisma.service.findMany({
      where: req.user!.role === "ADMIN" ? {} : { active: true },
      orderBy: { title: "asc" },
    });
    return res.json(services.map(format));
  }

  async update(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const data = serviceSchema.partial().parse(req.body);
    await ensureExists(id);
    const service = await prisma.service.update({ where: { id }, data });
    return res.json(format(service));
  }

  // Soft delete: o serviço continua nos chamados já criados
  async deactivate(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await ensureExists(id);
    const service = await prisma.service.update({ where: { id }, data: { active: false } });
    return res.json(format(service));
  }

  async activate(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await ensureExists(id);
    const service = await prisma.service.update({ where: { id }, data: { active: true } });
    return res.json(format(service));
  }
}

async function ensureExists(id: string) {
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) throw new AppError("Serviço não encontrado", 404);
}
