import { Router } from "express";
import { ensureAuthenticated } from "../middlewares/ensure-authenticated";
import { verifyRole } from "../middlewares/verify-role";
import { upload } from "../config/upload";
import { SessionsController } from "../controllers/sessions-controller";
import { AdminsController } from "../controllers/admins-controller";
import { TechniciansController } from "../controllers/technicians-controller";
import { ClientsController } from "../controllers/clients-controller";
import { ProfileController } from "../controllers/profile-controller";
import { ServicesController } from "../controllers/services-controller";
import { TicketsController } from "../controllers/tickets-controller";
import { ReportsController } from "../controllers/reports-controller";
import { CompaniesController } from "../controllers/companies-controller";
import { EmployeesController } from "../controllers/employees-controller";

const sessions = new SessionsController();
const admins = new AdminsController();
const technicians = new TechniciansController();
const clients = new ClientsController();
const profile = new ProfileController();
const services = new ServicesController();
const tickets = new TicketsController();
const reports = new ReportsController();
const companies = new CompaniesController();
const employees = new EmployeesController();

const admin = verifyRole(["ADMIN"]);

export const routes = Router();

// Públicas
routes.post("/sessions", sessions.create);
routes.post("/clients", clients.create);

// Daqui para baixo precisa estar logado (JWT)
routes.use(ensureAuthenticated);

// Perfil do usuário logado
routes.get("/profile", profile.show);
routes.patch("/profile/password", profile.updatePassword);
routes.patch("/profile/avatar", verifyRole(["TECHNICIAN", "CLIENT"]), upload.single("avatar"), profile.updateAvatar);

// Admins
routes.post("/admins", admin, admins.create);
routes.get("/admins", admin, admins.index);
routes.put("/admins/:id", admin, admins.update);
routes.delete("/admins/:id", admin, admins.delete);

// Técnicos (cliente pode listar para escolher no chamado)
routes.post("/technicians", admin, technicians.create);
routes.get("/technicians", verifyRole(["ADMIN", "CLIENT"]), technicians.index);
routes.get("/technicians/:id", verifyRole(["ADMIN", "TECHNICIAN"]), technicians.show);
routes.put("/technicians/:id", verifyRole(["ADMIN", "TECHNICIAN"]), technicians.update);
routes.patch("/technicians/:id/availability", admin, technicians.updateAvailability);

// Clientes
routes.get("/clients", admin, clients.index);
routes.put("/clients/:id", verifyRole(["ADMIN", "CLIENT"]), clients.update);
routes.delete("/clients/:id", verifyRole(["ADMIN", "CLIENT"]), clients.delete);

// Serviços
routes.get("/services", services.index);
routes.post("/services", admin, services.create);
routes.put("/services/:id", admin, services.update);
routes.patch("/services/:id/deactivate", admin, services.deactivate);
routes.patch("/services/:id/activate", admin, services.activate);

// Chamados
routes.post("/tickets", verifyRole(["CLIENT"]), tickets.create);
routes.get("/tickets", tickets.index);
routes.get("/tickets/:id", tickets.show);
routes.post("/tickets/:id/services", verifyRole(["TECHNICIAN"]), tickets.addService);
routes.delete("/tickets/:id/services/:itemId", verifyRole(["TECHNICIAN"]), tickets.removeService);
routes.patch("/tickets/:id/status", verifyRole(["ADMIN", "TECHNICIAN"]), tickets.updateStatus);

// Empresas e funcionários (admin)
routes.get("/companies", admin, companies.index);
routes.post("/companies", admin, companies.create);
routes.get("/employees", admin, employees.index);
routes.get("/employees/:id", admin, employees.show);
routes.post("/employees", admin, employees.create);
routes.put("/employees/:id", admin, employees.update);
routes.delete("/employees/:id", admin, employees.delete);

// Financeiro (admin)
routes.get("/reports/financial", admin, reports.financial);
