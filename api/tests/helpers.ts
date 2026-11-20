import request from "supertest";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";

export const api = () => request(app);

export async function resetDatabase() {
  await prisma.ticketService.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();
}

let counter = 0;

// Cria um usuário direto no banco e devolve o token de login
export async function createUserAndLogin(role: Role, extra: { availability?: string[] } = {}) {
  counter += 1;
  const email = `${role.toLowerCase()}${counter}@test.com`;
  const user = await prisma.user.create({
    data: {
      name: `${role} ${counter}`,
      email,
      password: await bcrypt.hash("123456", 8),
      role,
      ...extra,
    },
  });
  const res = await api().post("/sessions").send({ email, password: "123456" });
  return { user, token: res.body.token as string };
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
