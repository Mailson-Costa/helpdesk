# HelpDesk API

API do **Sistema de Gerenciamento de Chamados** (desafio prático da formação Full-Stack da Rocketseat).
Três perfis: **Admin**, **Técnico** e **Cliente**.

🔗 **Deploy:** _(link do Render — adicionar após o deploy)_

## Tecnologias

Node.js · TypeScript · Express · PostgreSQL · Prisma · Zod · JWT · Multer · Jest + Supertest · Docker

## Como rodar localmente

### Opção 1: com Docker

```bash
docker compose up --build
```

A API sobe em `http://localhost:3333` já com as migrações e o seed aplicados.

### Opção 2: sem Docker

Pré-requisitos: Node 20+ e PostgreSQL.

```bash
npm install
cp .env.example .env        # ajuste DATABASE_URL e JWT_SECRET
npx prisma migrate dev      # cria as tabelas
npm run seed                # cria admin, técnicos, serviços e cliente de exemplo
npm run dev                 # inicia em http://localhost:3333
```

### Variáveis de ambiente

| Variável       | Descrição                               |
|----------------|-----------------------------------------|
| `DATABASE_URL` | Connection string do PostgreSQL         |
| `JWT_SECRET`   | Segredo usado para assinar o token JWT  |
| `PORT`         | Porta da API (padrão `3333`)            |

## Testes

Crie um banco separado para testes e um arquivo `.env.test`:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/helpdesk_test"
JWT_SECRET="test-secret"
```

```bash
npm test
```

## Usuários de exemplo (seed)

Senha de todos: **123456**

| Perfil  | E-mail                  | Horários                    |
|---------|-------------------------|-----------------------------|
| Admin   | admin@helpdesk.com      | —                           |
| Técnico | tecnico1@helpdesk.com   | 08h–12h e 14h–18h           |
| Técnico | tecnico2@helpdesk.com   | 10h–14h e 16h–20h           |
| Técnico | tecnico3@helpdesk.com   | 12h–16h e 18h–22h           |
| Cliente | cliente@helpdesk.com    | —                           |

Serviços criados: instalação de softwares, instalação de hardwares, remoção de vírus, suporte a impressoras e conectividade de internet.

## Rotas

Todas as rotas, exceto as marcadas como públicas, exigem o header `Authorization: Bearer <token>`.

### Sessão e perfil
| Método | Rota                | Quem            | Descrição                                  |
|--------|---------------------|-----------------|--------------------------------------------|
| POST   | `/sessions`         | público         | Login (retorna token JWT)                  |
| GET    | `/profile`          | todos           | Dados do usuário logado                    |
| PATCH  | `/profile/password` | todos           | Troca de senha (técnico no 1º acesso)      |
| PATCH  | `/profile/avatar`   | técnico/cliente | Upload da foto (multipart, campo `avatar`) |

### Admins
| Método | Rota          | Quem  |
|--------|---------------|-------|
| POST   | `/admins`     | admin |
| GET    | `/admins`     | admin |
| PUT    | `/admins/:id` | admin |
| DELETE | `/admins/:id` | admin |

### Técnicos
| Método | Rota                             | Quem                | Descrição                                        |
|--------|----------------------------------|---------------------|--------------------------------------------------|
| POST   | `/technicians`                   | admin               | Cria com senha provisória e horário comercial    |
| GET    | `/technicians`                   | admin/cliente       | Lista técnicos e horários                        |
| GET    | `/technicians/:id`               | admin/próprio       | Detalhes                                         |
| PUT    | `/technicians/:id`               | admin/próprio       | Edita nome e e-mail                              |
| PATCH  | `/technicians/:id/availability`  | admin               | Altera horários (`["08:00","09:00"]`)            |

### Clientes
| Método | Rota           | Quem          | Descrição                                   |
|--------|----------------|---------------|---------------------------------------------|
| POST   | `/clients`     | público       | Cadastro                                    |
| GET    | `/clients`     | admin         | Lista                                       |
| PUT    | `/clients/:id` | admin/próprio | Edita                                       |
| DELETE | `/clients/:id` | admin/próprio | Exclui a conta **e todos os seus chamados** |

### Serviços
| Método | Rota                       | Quem  | Descrição                                     |
|--------|----------------------------|-------|-----------------------------------------------|
| GET    | `/services`                | todos | Admin vê todos; demais só os ativos           |
| POST   | `/services`                | admin | Cria (`title`, `price`)                        |
| PUT    | `/services/:id`            | admin | Edita                                          |
| PATCH  | `/services/:id/deactivate` | admin | Desativa (soft delete)                         |
| PATCH  | `/services/:id/activate`   | admin | Reativa                                        |

### Chamados
| Método | Rota                               | Quem                  | Descrição                                          |
|--------|------------------------------------|-----------------------|----------------------------------------------------|
| POST   | `/tickets`                         | cliente               | Cria (`title`, `description`, `serviceId`, `technicianId`) |
| GET    | `/tickets`                         | todos                 | Admin: todos · Técnico: atribuídos · Cliente: os seus |
| GET    | `/tickets/:id`                     | quem pode ver         | Detalhes com valores e total                       |
| POST   | `/tickets/:id/services`            | técnico responsável   | Adiciona serviço adicional                         |
| DELETE | `/tickets/:id/services/:itemId`    | técnico responsável   | Remove serviço adicional                           |
| PATCH  | `/tickets/:id/status`              | admin/técnico resp.   | `OPEN`, `IN_PROGRESS` ou `CLOSED`                  |

## Regras de negócio

- Técnico criado pelo admin recebe **senha provisória** (`mustChangePassword: true`) e horário padrão **08h–12h / 14h–18h**.
- Serviço desativado **não aparece** para novos chamados, mas **continua** nos chamados existentes.
- Excluir um cliente **exclui todos os chamados** dele.
- Cliente **não altera** chamados depois de criados; técnico **não cria** chamados nem mexe em contas de clientes.
- O chamado mostra o valor de cada serviço e o **total**.
