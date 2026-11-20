import { api, createUserAndLogin, resetDatabase, auth } from "./helpers";
import { prisma } from "../src/lib/prisma";

let admin: { token: string };
let client: { token: string; user: { id: string } };
let tech: { token: string; user: { id: string } };
let otherTech: { token: string };
let mainService: { id: string };
let extraService: { id: string };
let ticketId: string;

beforeAll(async () => {
  await resetDatabase();
  admin = await createUserAndLogin("ADMIN");
  client = await createUserAndLogin("CLIENT");
  tech = await createUserAndLogin("TECHNICIAN");
  otherTech = await createUserAndLogin("TECHNICIAN");
  mainService = await prisma.service.create({ data: { title: "Remoção de vírus", price: 180 } });
  extraService = await prisma.service.create({ data: { title: "Backup", price: 70.5 } });
});
afterAll(() => prisma.$disconnect());

describe("Chamados", () => {
  it("cliente cria chamado escolhendo serviço e técnico", async () => {
    const res = await api().post("/tickets").set(auth(client.token)).send({
      title: "PC lento",
      description: "Computador muito lento desde ontem",
      serviceId: mainService.id,
      technicianId: tech.user.id,
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("OPEN");
    expect(res.body.total).toBe(180);
    ticketId = res.body.id;
  });

  it("técnico não pode criar chamado", async () => {
    const res = await api().post("/tickets").set(auth(tech.token)).send({});
    expect(res.status).toBe(403);
  });

  it("cada perfil vê só os seus chamados", async () => {
    expect((await api().get("/tickets").set(auth(client.token))).body).toHaveLength(1);
    expect((await api().get("/tickets").set(auth(tech.token))).body).toHaveLength(1);
    expect((await api().get("/tickets").set(auth(otherTech.token))).body).toHaveLength(0);
    expect((await api().get("/tickets").set(auth(admin.token))).body).toHaveLength(1);
  });

  it("técnico responsável adiciona serviço e o total é somado", async () => {
    const res = await api().post(`/tickets/${ticketId}/services`).set(auth(tech.token))
      .send({ serviceId: extraService.id });
    expect(res.status).toBe(201);
    expect(res.body.services).toHaveLength(2);
    expect(res.body.total).toBe(250.5);
  });

  it("outro técnico não acessa o chamado", async () => {
    const res = await api().post(`/tickets/${ticketId}/services`).set(auth(otherTech.token))
      .send({ serviceId: extraService.id });
    expect(res.status).toBe(404);
  });

  it("cliente não pode alterar o chamado", async () => {
    const res = await api().patch(`/tickets/${ticketId}/status`).set(auth(client.token))
      .send({ status: "CLOSED" });
    expect(res.status).toBe(403);
  });

  it("técnico inicia e encerra o atendimento", async () => {
    const start = await api().patch(`/tickets/${ticketId}/status`).set(auth(tech.token))
      .send({ status: "IN_PROGRESS" });
    expect(start.body.status).toBe("IN_PROGRESS");

    const end = await api().patch(`/tickets/${ticketId}/status`).set(auth(tech.token))
      .send({ status: "CLOSED" });
    expect(end.body.status).toBe("CLOSED");
  });

  it("admin altera o status e não aceita status inválido", async () => {
    const ok = await api().patch(`/tickets/${ticketId}/status`).set(auth(admin.token)).send({ status: "OPEN" });
    expect(ok.status).toBe(200);
    const bad = await api().patch(`/tickets/${ticketId}/status`).set(auth(admin.token)).send({ status: "PAUSADO" });
    expect(bad.status).toBe(400);
  });

  it("serviço desativado continua no chamado já criado", async () => {
    await prisma.service.update({ where: { id: extraService.id }, data: { active: false } });
    const res = await api().get(`/tickets/${ticketId}`).set(auth(admin.token));
    expect(res.body.services.map((s: { title: string }) => s.title)).toContain("Backup");
  });

  it("excluir o cliente exclui os chamados dele", async () => {
    const res = await api().delete(`/clients/${client.user.id}`).set(auth(admin.token));
    expect(res.status).toBe(204);
    expect(await prisma.ticket.count({ where: { id: ticketId } })).toBe(0);
  });
});
