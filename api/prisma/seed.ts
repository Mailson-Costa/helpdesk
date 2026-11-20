import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const hours = (...ranges: [number, number][]) =>
  ranges.flatMap(([start, end]) =>
    Array.from({ length: end - start }, (_, i) => `${String(start + i).padStart(2, "0")}:00`),
  );

async function main() {
  const password = await bcrypt.hash("123456", 8);

  await prisma.user.upsert({
    where: { email: "admin@helpdesk.com" },
    update: {},
    create: { name: "Administrador", email: "admin@helpdesk.com", password, role: "ADMIN" },
  });

  const technicians = [
    { name: "Técnico 1", email: "tecnico1@helpdesk.com", availability: hours([8, 12], [14, 18]) },
    { name: "Técnico 2", email: "tecnico2@helpdesk.com", availability: hours([10, 14], [16, 20]) },
    { name: "Técnico 3", email: "tecnico3@helpdesk.com", availability: hours([12, 16], [18, 22]) },
  ];
  for (const t of technicians) {
    await prisma.user.upsert({
      where: { email: t.email },
      update: {},
      create: { ...t, password, role: "TECHNICIAN" },
    });
  }

  await prisma.user.upsert({
    where: { email: "cliente@helpdesk.com" },
    update: {},
    create: { name: "Cliente Exemplo", email: "cliente@helpdesk.com", password, role: "CLIENT" },
  });

  const services = [
    { title: "Instalação e atualização de softwares", price: 150 },
    { title: "Instalação e atualização de hardwares", price: 200 },
    { title: "Diagnóstico e remoção de vírus", price: 180 },
    { title: "Suporte a impressoras", price: 120 },
    { title: "Solução de problemas de conectividade de internet", price: 100 },
  ];
  if ((await prisma.service.count()) === 0) {
    await prisma.service.createMany({ data: services });
  }

  console.log("🌱 Seed concluído");
}

main().finally(() => prisma.$disconnect());
