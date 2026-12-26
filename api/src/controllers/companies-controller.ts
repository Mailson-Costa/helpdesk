import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";

const companySchema = z.object({
  name: z.string().trim().min(2, "Nome da empresa muito curto"),
  cnpj: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length === 14, "CNPJ deve ter 14 dígitos")
    .optional(),
});

export class CompaniesController {
  async index(_req: Request, res: Response) {
    const companies = await prisma.company.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { employees: true } } },
    });
    return res.json(
      companies.map(({ _count, ...company }) => ({ ...company, employeesCount: _count.employees })),
    );
  }

  async create(req: Request, res: Response) {
    const data = companySchema.parse(req.body);

    const byName = await prisma.company.findUnique({ where: { name: data.name } });
    if (byName) throw new AppError("Já existe uma empresa com este nome", 409);
    if (data.cnpj) {
      const byCnpj = await prisma.company.findUnique({ where: { cnpj: data.cnpj } });
      if (byCnpj) throw new AppError("Já existe uma empresa com este CNPJ", 409);
    }

    const company = await prisma.company.create({ data });
    return res.status(201).json({ ...company, employeesCount: 0 });
  }
}