import { api, createUserAndLogin, resetDatabase, auth } from "./helpers";
import { prisma } from "../src/lib/prisma";

beforeAll(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("Autenticação", () => {
  it("faz login e devolve token sem a senha", async () => {
    await api().post("/clients").send({ name: "Ana", email: "ana@test.com", password: "123456" });
    const res = await api().post("/sessions").send({ email: "ana@test.com", password: "123456" });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.password).toBeUndefined();
  });

  it("recusa senha errada", async () => {
    const res = await api().post("/sessions").send({ email: "ana@test.com", password: "errada" });
    expect(res.status).toBe(401);
  });

  it("bloqueia rotas sem token", async () => {
    const res = await api().get("/tickets");
    expect(res.status).toBe(401);
  });

  it("devolve o perfil do usuário logado", async () => {
    const { token, user } = await createUserAndLogin("CLIENT");
    const res = await api().get("/profile").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(user.id);
  });
});
