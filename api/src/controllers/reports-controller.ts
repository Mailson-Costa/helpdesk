import { Request, Response } from "express";
import { z } from "zod";
import { TicketStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";

const querySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]).optional(),
  technicianId: z.string().uuid().optional(),
});

type Bucket = { quantity: number; total: number };
const empty = (): Bucket => ({ quantity: 0, total: 0 });
const round = (n: number) => Math.round(n * 100) / 100;

export class ReportsController {
  // Relatório financeiro (admin): valores por serviço, técnico, status e mês
  async financial(req: Request, res: Response) {
    const { from, to, status, technicianId } = querySchema.parse(req.query);

    // "to" inclui o dia inteiro
    const toEnd = to ? new Date(to.getTime() + 24 * 60 * 60 * 1000 - 1) : undefined;

    const tickets = await prisma.ticket.findMany({
      where: {
        createdAt: { gte: from, lte: toEnd },
        status,
        technicianId,
      },
      include: { services: { include: { service: true } }, technician: true },
    });

    const byStatus: Record<TicketStatus, Bucket> = {
      OPEN: empty(), IN_PROGRESS: empty(), CLOSED: empty(),
    };
    const byService = new Map<string, { serviceId: string; title: string; active: boolean; main: Bucket; additional: Bucket }>();
    const byTechnician = new Map<string, { technicianId: string; name: string; tickets: number; total: number }>();
    const byMonth = new Map<string, { month: string; tickets: number; total: number }>();

    for (const ticket of tickets) {
      const ticketTotal = ticket.services.reduce((sum, s) => sum + Number(s.price), 0);

      byStatus[ticket.status].quantity += 1;
      byStatus[ticket.status].total += ticketTotal;

      const tech = byTechnician.get(ticket.technicianId) ??
        { technicianId: ticket.technicianId, name: ticket.technician.name, tickets: 0, total: 0 };
      tech.tickets += 1;
      tech.total += ticketTotal;
      byTechnician.set(ticket.technicianId, tech);

      const month = ticket.createdAt.toISOString().slice(0, 7); // "2026-11"
      const m = byMonth.get(month) ?? { month, tickets: 0, total: 0 };
      m.tickets += 1;
      m.total += ticketTotal;
      byMonth.set(month, m);

      for (const item of ticket.services) {
        const entry = byService.get(item.serviceId) ?? {
          serviceId: item.serviceId,
          title: item.service.title,
          active: item.service.active,
          main: empty(),
          additional: empty(),
        };
        const bucket = item.isAdditional ? entry.additional : entry.main;
        bucket.quantity += 1;
        bucket.total += Number(item.price);
        byService.set(item.serviceId, entry);
      }
    }

    const grandTotal = tickets.reduce((sum, t) => sum + t.services.reduce((s, i) => s + Number(i.price), 0), 0);

    return res.json({
      summary: {
        tickets: tickets.length,
        total: round(grandTotal),
        received: round(byStatus.CLOSED.total), // encerrados = faturado
        pending: round(byStatus.OPEN.total + byStatus.IN_PROGRESS.total), // ainda em aberto
        averageTicket: tickets.length ? round(grandTotal / tickets.length) : 0,
      },
      byStatus: Object.fromEntries(
        Object.entries(byStatus).map(([k, v]) => [k, { quantity: v.quantity, total: round(v.total) }]),
      ),
      byService: [...byService.values()]
        .map((s) => ({
          ...s,
          main: { quantity: s.main.quantity, total: round(s.main.total) },
          additional: { quantity: s.additional.quantity, total: round(s.additional.total) },
          quantity: s.main.quantity + s.additional.quantity,
          total: round(s.main.total + s.additional.total),
          percent: grandTotal ? round(((s.main.total + s.additional.total) / grandTotal) * 100) : 0,
        }))
        .sort((a, b) => b.total - a.total),
      byTechnician: [...byTechnician.values()]
        .map((t) => ({ ...t, total: round(t.total) }))
        .sort((a, b) => b.total - a.total),
      byMonth: [...byMonth.values()]
        .map((m) => ({ ...m, total: round(m.total) }))
        .sort((a, b) => a.month.localeCompare(b.month)),
    });
  }
}
