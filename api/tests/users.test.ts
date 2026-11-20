import { api, createUserAndLogin, resetDatabase, auth } from "./helpers";
import { prisma } from "../src/lib/prisma";

let adminToken: string;

beforeAll(async () => {
  await resetDatabase();
  adminToken = (await createUserAndLogin("ADMIN")).token;
});
afterAll(() => prisma.$disconnect());

describe("Admin", () => {
  it("cria e lista admins", async () => {
    const created = await api().post("/admins").set(auth(adminToken))
      .send({ name: "Outro Admin", email: "admin2@test.com", password: "123456" });
    expect(created.status).toBe(201);

    const list = await api().get("/admins").set(auth(adminToken));
    expect(list.body.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Técnicos", () => {
  it("admin cria técnico com horário comercial padrão e senha provisória", async () => {
    const res = await api().post("/technicians").set(auth(adminToken))
      .send({ name: "Téc", email: "tec@test.com", password: "provisoria" });

    expect(res.status).toBe(201);
    expect(res.body.mustChangePassword).toBe(true);
    expect(res.body.availability).toEqual([
      "08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00",
    ]);
  });

  it("técnico troca a senha no primeiro acesso", async () => {
    const login = await api().post("/sessions").send({ email: "tec@test.com", password: "provisoria" });
    const res = await api().patch("/profile/password").set(auth(login.body.token))
      .send({ currentPassword: "provisoria", newPassword: "novaSenha" });
    expect(res.status).toBe(204);

    const profile = await api().get("/profile").set(auth(login.body.token));
    expect(profile.body.mustChangePassword).toBe(false);
  });

  it("admin altera os horários do técnico", async () => {
    const { user } = await createUserAndLogin("TECHNICIAN");
    const res = await api().patch(`/technicians/${user.id}/availability`).set(auth(adminToken))
      .send({ availability: ["10:00", "11:00"] });
    expect(res.status).toBe(200);
    expect(res.body.availability).toEqual(["10:00", "11:00"]);
  });

  it("técnico edita o próprio perfil, mas não o de outro técnico", async () => {
    const me = await createUserAndLogin("TECHNICIAN");
    const other = await createUserAndLogin("TECHNICIAN");

    const ok = await api().put(`/technicians/${me.user.id}`).set(auth(me.token)).send({ name: "Novo Nome" });
    expect(ok.status).toBe(200);

    const forbidden = await api().put(`/technicians/${other.user.id}`).set(auth(me.token)).send({ name: "X" });
    expect(forbidden.status).toBe(403);
  });

  it("técnico não pode criar técnicos nem mexer em clientes", async () => {
    const tec = await createUserAndLogin("TECHNICIAN");
    const client = await createUserAndLogin("CLIENT");

    expect((await api().post("/technicians").set(auth(tec.token)).send({})).status).toBe(403);
    expect((await api().put(`/clients/${client.user.id}`).set(auth(tec.token)).send({ name: "X" })).status).toBe(403);
    expect((await api().delete(`/clients/${client.user.id}`).set(auth(tec.token))).status).toBe(403);
  });
});

describe("Clientes", () => {
  it("cliente se cadastra sem login e não pode repetir e-mail", async () => {
    const data = { name: "Bia", email: "bia@test.com", password: "123456" };
    expect((await api().post("/clients").send(data)).status).toBe(201);
    expect((await api().post("/clients").send(data)).status).toBe(409);
  });

  it("valida os dados com Zod", async () => {
    const res = await api().post("/clients").send({ name: "B", email: "nao-é-email", password: "1" });
    expect(res.status).toBe(400);
  });

  it("cliente não pode editar outro cliente", async () => {
    const a = await createUserAndLogin("CLIENT");
    const b = await createUserAndLogin("CLIENT");
    const res = await api().put(`/clients/${b.user.id}`).set(auth(a.token)).send({ name: "X" });
    expect(res.status).toBe(403);
  });

  it("admin lista clientes", async () => {
    const res = await api().get("/clients").set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.every((c: { role: string }) => c.role === "CLIENT")).toBe(true);
  });
});
