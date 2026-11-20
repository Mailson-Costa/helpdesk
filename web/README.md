# HelpDesk Web

Front-end do **Sistema de Gerenciamento de Chamados** (desafio prático da formação Full-Stack da Rocketseat), com painéis para **Admin**, **Técnico** e **Cliente**, feito com **Mobile First** a partir do layout do Figma.

🔗 **Deploy:** _(link da Vercel — adicionar após o deploy)_
🔗 **API:** veja a pasta [`../api`](../api)

## Tecnologias

React · TypeScript · Vite · TailwindCSS · React Router · Lucide Icons

## Como rodar localmente

Pré-requisito: a API rodando (veja o README da pasta `api`).

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3333
npm run dev              # abre em http://localhost:5173
```

### Variáveis de ambiente

| Variável       | Descrição              |
|----------------|------------------------|
| `VITE_API_URL` | Endereço da API        |

## Usuários de exemplo

Senha de todos: **123456**

| Perfil  | E-mail                |
|---------|-----------------------|
| Admin   | admin@helpdesk.com    |
| Técnico | tecnico1@helpdesk.com |
| Técnico | tecnico2@helpdesk.com |
| Técnico | tecnico3@helpdesk.com |
| Cliente | cliente@helpdesk.com  |

## Telas

- **Login e cadastro** de cliente
- **Troca de senha obrigatória** no primeiro acesso do técnico
- **Admin:** lista de todos os chamados, técnicos (criar/editar e horários), clientes (editar/excluir) e serviços (criar/editar/desativar)
- **Técnico:** chamados agrupados por status com os botões **Iniciar** e **Encerrar**, e inclusão de serviços adicionais
- **Cliente:** histórico de chamados e criação de chamado escolhendo serviço e técnico
- **Perfil:** editar dados, trocar senha e enviar foto
- **Detalhe do chamado:** valor de cada serviço e o total
