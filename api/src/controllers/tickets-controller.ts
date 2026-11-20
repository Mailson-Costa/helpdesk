import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/app-error";
import { formatTicket, ticketInclude } from "../utils/serializers";

const idParamSchema = z.object({ id: z.string().uuid() });

export class TicketsController {
  // Cliente cria o chamado escolhendo serviço e técnico
  async create(req: Request, res: Response) {
    const data = z
      .object({
        title: z.string().trim().min(3, "Título muito curto"),
        description: z.string().trim().min(5, "Descreva melhor o problema"),
        serviceId: z.string().uuid(),
        technicianId: z.string().uuid(),
      })
      .parse(req.body);

    const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
    if (!service || !service.active) throw new AppError("Serviço indisponível", 404);

    const technician = await prisma.user.findUnique({ where: { id: data.technicianId } });
    if (!technician || technician.role !== "TECHNICIAN") {
      throw new AppError("Técnico não encontrado", 404);
    }

    const ticket = await prisma.ticket.create({
      data: {
        title: data.title,
        description: data.description,
        clientId: req.user!.id,
        technicianId: technician.id,
        services: { create: { serviceId: service.id, price: service.price } },
      },
      include: ticketInclude,
    });
    return res.status(201).json(formatTicket(ticket));
  }

  // Cada perfil só enxerga os chamados que pode ver
  async index(req: Request, res: Response) {
    const { id, role } = req.user!;
    const where =
      role === "ADMIN" ? {} : role === "TECHNICIAN" ? { technicianId: id } : { clientId: id };

    const tickets = await prisma.ticket.findMany({
      where,
      include: ticketInclude,
      orderBy: { createdAt: "desc" },
    });
    return res.json(tickets.map(formatTicket));
  }

  async show(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const ticket = await findVisibleTicket(req, id);
    return res.json(formatTicket(ticket));
  }

  // Técnico responsável adiciona serviços extras
  async addService(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const { serviceId } = z.object({ serviceId: z.string().uuid() }).parse(req.body);

    const ticket = await findVisibleTicket(req, id);
    if (ticket.status === "CLOSED") throw new AppError("Chamado já encerrado");

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.active) throw new AppError("Serviço indisponível", 404);

    await prisma.ticketService.create({
      data: { ticketId: ticket.id, serviceId, price: service.price, isAdditional: true },
    });
    const updated = await prisma.ticket.findUniqueOrThrow({ where: { id }, include: ticketInclude });
    return res.status(201).json(formatTicket(updated));
  }

  // Técnico responsável remove um serviço adicional
  async removeService(req: Request, res: Response) {
    const { id, itemId } = z
      .object({ id: z.string().uuid(), itemId: z.string().uuid() })
      .parse(req.params);

    const ticket = await findVisibleTicket(req, id);
    if (ticket.status === "CLOSED") throw new AppError("Chamado já encerrado");

    const item = ticket.services.find((s) => s.id === itemId);
    if (!item) throw new AppError("Serviço não encontrado no chamado", 404);
    if (!item.isAdditional) throw new AppError("O serviço principal não pode ser removido");

    await prisma.ticketService.delete({ where: { id: itemId } });
    const updated = await prisma.ticket.findUniqueOrThrow({ where: { id }, include: ticketInclude });
    return res.json(formatTicket(updated));
  }

  // Admin ou técnico responsável alteram o status
  async updateStatus(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const { status } = z
      .object({ status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]) })
      .parse(req.body);

    await findVisibleTicket(req, id);
    const ticket = await prisma.ticket.update({
      where: { id },
      data: { status },
      include: ticketInclude,
    });
    return res.json(formatTicket(ticket));
  }
}

async function findVisibleTicket(req: Request, id: string) {
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: ticketInclude });
  if (!ticket) throw new AppError("Chamado não encontrado", 404);

  const { id: userId, role } = req.user!;
  const canSee =
    role === "ADMIN" ||
    (role === "TECHNICIAN" && ticket.technicianId === userId) ||
    (role === "CLIENT" && ticket.clientId === userId);

  if (!canSee) throw new AppError("Chamado não encontrado", 404);
  return ticket;
}
