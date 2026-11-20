import { Prisma, User } from "@prisma/client";

// Remove a senha antes de devolver o usuário na API
export function publicUser(user: User) {
  const { password, ...rest } = user;
  return rest;
}

type TicketWithServices = Prisma.TicketGetPayload<{
  include: {
    services: { include: { service: true } };
    client: true;
    technician: true;
  };
}>;

// Formata o chamado com o valor de cada serviço e o total
export function formatTicket(ticket: TicketWithServices) {
  const services = ticket.services.map((item) => ({
    id: item.id,
    serviceId: item.serviceId,
    title: item.service.title,
    price: Number(item.price),
    isAdditional: item.isAdditional,
  }));

  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    client: publicUser(ticket.client),
    technician: publicUser(ticket.technician),
    services,
    total: services.reduce((sum, s) => sum + s.price, 0),
  };
}

export const ticketInclude = {
  services: { include: { service: true }, orderBy: { createdAt: "asc" as const } },
  client: true,
  technician: true,
};
