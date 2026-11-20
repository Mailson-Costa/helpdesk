import { Link, useNavigate } from 'react-router-dom'
import { CircleCheck, Clock2, Eye, Plus } from 'lucide-react'
import { useAuth } from '../contexts/auth'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { currency, dateTime, shortId } from '../lib/format'
import type { Ticket, TicketStatus } from '../lib/types'
import { Avatar, Button, Empty, ErrorText, PageTitle } from '../components/ui'
import { StatusBadge } from '../components/status-badge'

const order: TicketStatus[] = ['IN_PROGRESS', 'OPEN', 'CLOSED']

export function TicketsPage() {
  const { user } = useAuth()
  const { data: tickets, error, loading, reload } = useFetch<Ticket[]>('/tickets')

  async function changeStatus(id: string, status: TicketStatus) {
    await api(`/tickets/${id}/status`, { method: 'PATCH', body: { status } })
    reload()
  }

  const title = user?.role === 'ADMIN' ? 'Chamados' : 'Meus chamados'
  const action = user?.role === 'CLIENT' && (
    <Link to="/novo-chamado"><Button><Plus size={16} /> <span className="hidden sm:inline">Novo chamado</span></Button></Link>
  )

  if (loading) return <PageTitle>{title}</PageTitle>

  return (
    <>
      <PageTitle action={action}>{title}</PageTitle>
      <ErrorText>{error}</ErrorText>
      {tickets?.length === 0 && <Empty>Nenhum chamado por aqui ainda.</Empty>}

      {user?.role === 'TECHNICIAN' ? (
        // Técnico: cards agrupados por status, como no Figma
        <div className="flex flex-col gap-8">
          {order.map((status) => {
            const group = tickets?.filter((t) => t.status === status) ?? []
            if (!group.length) return null
            return (
              <section key={status}>
                <StatusBadge status={status} />
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((t) => <TicketCard key={t.id} ticket={t} onStatus={changeStatus} />)}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <TicketTable tickets={tickets ?? []} showClient={user?.role === 'ADMIN'} />
      )}
    </>
  )
}

function TicketCard({ ticket, onStatus }: { ticket: Ticket; onStatus: (id: string, s: TicketStatus) => void }) {
  return (
    <div className="flex flex-col rounded-[10px] border border-gray-500 bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold text-gray-400">{shortId(ticket.id)}</span>
        <div className="flex gap-1">
          <Link to={`/chamados/${ticket.id}`}><Button size="sm" variant="secondary" aria-label="Ver"><Eye size={14} /></Button></Link>
          {ticket.status === 'OPEN' && (
            <Button size="sm" onClick={() => onStatus(ticket.id, 'IN_PROGRESS')}><Clock2 size={14} /> Iniciar</Button>
          )}
          {ticket.status === 'IN_PROGRESS' && (
            <Button size="sm" onClick={() => onStatus(ticket.id, 'CLOSED')}><CircleCheck size={14} /> Encerrar</Button>
          )}
        </div>
      </div>
      <h3 className="mt-1 font-bold">{ticket.title}</h3>
      <p className="text-xs text-gray-300">{ticket.services[0]?.title}</p>
      <div className="mt-4 flex justify-between text-xs">
        <span>{dateTime(ticket.createdAt)}</span>
        <span className="font-bold">{currency(ticket.total)}</span>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-gray-500 pt-4">
        <span className="flex items-center gap-2 text-sm font-bold">
          <Avatar name={ticket.client.name} avatar={ticket.client.avatar} size="sm" /> {ticket.client.name}
        </span>
        <StatusBadge status={ticket.status} iconOnly />
      </div>
    </div>
  )
}

function TicketTable({ tickets, showClient }: { tickets: Ticket[]; showClient: boolean }) {
  const navigate = useNavigate()
  if (!tickets.length) return null
  return (
    <div className="overflow-hidden rounded-[10px] border border-gray-500 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-gray-400">
          <tr className="border-b border-gray-500">
            <th className="hidden p-3 font-bold md:table-cell">Atualizado em</th>
            <th className="hidden p-3 font-bold md:table-cell">Id</th>
            <th className="p-3 font-bold">Título e serviço</th>
            <th className="hidden p-3 font-bold sm:table-cell">Valor total</th>
            {showClient && <th className="hidden p-3 font-bold lg:table-cell">Cliente</th>}
            <th className="hidden p-3 font-bold lg:table-cell">Técnico</th>
            <th className="p-3 font-bold">Status</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id} onClick={() => navigate(`/chamados/${t.id}`)} className="cursor-pointer border-b border-gray-500 last:border-0 hover:bg-gray-600">
              <td className="hidden p-3 text-xs md:table-cell">{dateTime(t.updatedAt)}</td>
              <td className="hidden p-3 text-xs font-bold md:table-cell">{shortId(t.id)}</td>
              <td className="p-3">
                <p className="font-bold">{t.title}</p>
                <p className="text-xs text-gray-300">{t.services[0]?.title}</p>
              </td>
              <td className="hidden p-3 sm:table-cell">{currency(t.total)}</td>
              {showClient && (
                <td className="hidden p-3 lg:table-cell">
                  <span className="flex items-center gap-2"><Avatar name={t.client.name} avatar={t.client.avatar} size="sm" />{t.client.name}</span>
                </td>
              )}
              <td className="hidden p-3 lg:table-cell">
                <span className="flex items-center gap-2"><Avatar name={t.technician.name} avatar={t.technician.avatar} size="sm" />{t.technician.name}</span>
              </td>
              <td className="p-3">
                <span className="sm:hidden"><StatusBadge status={t.status} iconOnly /></span>
                <span className="hidden sm:inline"><StatusBadge status={t.status} /></span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
