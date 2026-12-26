import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { isValidCpf, normalizeCpf } from "../utils/cpf";
import { idParamSchema } from "./users-helpers";

const employeeSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto"),
  cpf: z
    .string()
    .trim()
    .refine(isValidCpf, "CPF inválido")
    .transform(normalizeCpf),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length === 10 || v.length === 11, "Telefone deve ter 10 ou 11 dígitos (com DDD)"),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  position: z.string().trim().min(2, "Cargo muito curto"),
  companyId: z.string().uuid("Selecione a empresa"),
  admissionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de admissão inválida")
    .transform((v) => new Date(`${v}T00:00:00.000Z`))
    .refine((d) => !Number.isNaN(d.getTime()), "Data de admissão inválida")
    .refine((d) => d.getTime() <= Date.now(), "Data de admissão não pode ser no futuro"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  // Conta de acesso ligada (opcional): usado ao importar técnicos
  userId: z.string().uuid().nullable().optional(),
});

const querySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

const include = {
  company: { select: { id: true, name: true } },
  user: { select: { id: true, name: true, email: true, role: true } },
} as const;

// A data sai como "AAAA-MM-DD" para o formulário e a exibição não sofrerem com fuso
function serialize<T extends { admissionDate: Date }>(employee: T) {
  return { ...employee, admissionDate: employee.admissionDate.toISOString().slice(0, 10) };
}

export class EmployeesController {
  async index(req: Request, res: Response) {
    const { search, status } = querySchema.parse(req.query);
    const digits = search ? search.replace(/\D/g, "") : "";

    const employees = await prisma.employee.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { position: { contains: search, mode: "insensitive" } },
                { company: { name: { contains: search, mode: "insensitive" } } },
                ...(digits ? [{ cpf: { contains: digits } }] : []),
              ],
            }
          : {}),
      },
      include,
      orderBy: { name: "asc" },
    });
    return res.json(employees.map(serialize));
  }

  async show(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const employee = await prisma.employee.findUnique({ where: { id }, include });
    if (!employee) throw new AppError("Funcionário não encontrado", 404);
    return res.json(serialize(employee));
  }

  async create(req: Request, res: Response) {
    const data = employeeSchema.parse(req.body);
    await ensureCompanyExists(data.companyId);
    await ensureCpfAndEmailAreFree(data.cpf, data.email);
    if (data.userId) await ensureUserIsFree(data.userId);

    const employee = await prisma.employee.create({ data, include });
    return res.status(201).json(serialize(employee));
  }

  async update(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const data = employeeSchema.parse(req.body);
    await ensureEmployeeExists(id);
    await ensureCompanyExists(data.companyId);
    await ensureCpfAndEmailAreFree(data.cpf, data.email, id);
    if (data.userId) await ensureUserIsFree(data.userId, id);

    const employee = await prisma.employee.update({ where: { id }, data, include });
    return res.json(serialize(employee));
  }

  async delete(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await ensureEmployeeExists(id);
    await prisma.employee.delete({ where: { id } });
    return res.status(204).send();
  }
}

async function ensureEmployeeExists(id: string) {
  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) throw new AppError("Funcionário não encontrado", 404);
}

async function ensureCompanyExists(companyId: string) {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) throw new AppError("Empresa não encontrada", 404);
}

async function ensureCpfAndEmailAreFree(cpf: string, email: string, ignoreId?: string) {
  const byCpf = await prisma.employee.findUnique({ where: { cpf } });
  if (byCpf && byCpf.id !== ignoreId) {
    throw new AppError("Já existe um funcionário com este CPF", 409);
  }
  const byEmail = await prisma.employee.findUnique({ where: { email } });
  if (byEmail && byEmail.id !== ignoreId) {
    throw new AppError("Já existe um funcionário com este e-mail", 409);
  }
}

async function ensureUserIsFree(userId: string, ignoreId?: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("Usuário ligado não encontrado", 404);
  const linked = await prisma.employee.findUnique({ where: { userId } });
  if (linked && linked.id !== ignoreId) {
    throw new AppError("Este usuário já está ligado a outro funcionário", 409);
  }
}
