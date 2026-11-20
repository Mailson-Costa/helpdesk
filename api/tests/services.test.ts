import { api, createUserAndLogin, resetDatabase, auth } from "./helpers";
import { prisma } from "../src/lib/prisma";

let adminToken: string;
let clientToken: string;

beforeAll(async () => {
  await resetDatabase();
  adminToken = (await createUserAndLogin("ADMIN")).token;
  clientToken = (await createUserAndLogin("CLIENT")).token;
});
afterAll(() => prisma.$disconnect());

describe("Serviços", () => {
  let serviceId: string;

  it("admin cria serviço", async () => {
    const res = await api().post("/services").set(auth(adminToken))
      .send({ title: "Suporte a impressoras", price: 120 });
    expect(res.status).toBe(201);
    expect(res.body.price).toBe(120);
    serviceId = res.body.id;
  });

  it("cliente não pode criar serviço", async () => {
    const res = await api().post("/services").set(auth(clientToken)).send({ title: "X", price: 1 });
    expect(res.status).toBe(403);
  });

  it("admin edita serviço", async () => {
    const res = await api().put(`/services/${serviceId}`).set(auth(adminToken)).send({ price: 130.5 });
    expect(res.body.price).toBe(130.5);
  });

  it("serviço desativado some para o cliente mas continua para o admin", async () => {
    await api().patch(`/services/${serviceId}/deactivate`).set(auth(adminToken));

    const forClient = await api().get("/services").set(auth(clientToken));
    expect(forClient.body.find((s: { id: string }) => s.id === serviceId)).toBeUndefined();

    const forAdmin = await api().get("/services").set(auth(adminToken));
    expect(forAdmin.body.find((s: { id: string }) => s.id === serviceId).active).toBe(false);
  });
});
