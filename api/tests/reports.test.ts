import { api, createUserAndLogin, resetDatabase, auth } from "./helpers";
import { prisma } from "../src/lib/prisma";

let admin: { token: string };
let client: { token: string };
let tech: { token: string; user: { id: string } };

beforeAll(async () => {
  await resetDatabase();
  admin = await createUserAndLogin("ADMIN");
  client = await createUserAndLogin("CLIENT");
  tech = await createUserAndLogin("TECHNICIAN");

  const virus = await prisma.service.create({ data: { title: "Vírus", price: 100 } });
  const backup = await prisma.service.create({ data: { title: "Backup", price: 50 } });

  const create = (serviceId: string) =>
    api().post("/tickets").set(auth(client.token))
      .send({ title: "Chamado", description: "Descrição do chamado", serviceId, technicianId: tech.user.id });

  const t1 = (await create(virus.id)).body;
  await create(virus.id);
  await create(backup.id);

  // t1: backup adicional e encerrado
  await api().post(`/tickets/${t1.id}/services`).set(auth(tech.token)).send({ serviceId: backup.id });
  await api().patch(`/tickets/${t1.id}/status`).set(auth(tech.token)).send({ status: "CLOSED" });
});
afterAll(() => prisma.$disconnect());

describe("Relatório financeiro", () => {
  it("só o admin acessa", async () => {
    expect((await api().get("/reports/financial").set(auth(client.token))).status).toBe(403);
    expect((await api().get("/reports/financial").set(auth(tech.token))).status).toBe(403);
  });

  it("soma valores por serviço, status e técnico", async () => {
    const res = await api().get("/reports/financial").set(auth(admin.token));
    expect(res.status).toBe(200);

    const { summary, byService, byStatus, byTechnician } = res.body;
    expect(summary.tickets).toBe(3);
    expect(summary.total).toBe(300); // 150 + 100 + 50
    expect(summary.received).toBe(150); // só o encerrado
    expect(summary.pending).toBe(150);
    expect(summary.averageTicket).toBe(100);

    const virus = byService.find((s: { title: string }) => s.title === "Vírus");
    expect(virus.quantity).toBe(2);
    expect(virus.total).toBe(200);

    const backup = byService.find((s: { title: string }) => s.title === "Backup");
    expect(backup.main).toEqual({ quantity: 1, total: 50 });
    expect(backup.additional).toEqual({ quantity: 1, total: 50 });

    expect(byStatus.CLOSED).toEqual({ quantity: 1, total: 150 });
    expect(byTechnician[0].total).toBe(300);
  });

  it("filtra por status", async () => {
    const res = await api().get("/reports/financial?status=CLOSED").set(auth(admin.token));
    expect(res.body.summary.tickets).toBe(1);
    expect(res.body.summary.total).toBe(150);
  });

  it("filtra por período", async () => {
    const res = await api().get("/reports/financial?from=2000-01-01&to=2000-12-31").set(auth(admin.token));
    expect(res.body.summary.tickets).toBe(0);
  });
});
