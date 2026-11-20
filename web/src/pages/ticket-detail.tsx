import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CircleCheck, CircleHelp, Clock2, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../contexts/auth'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { currency, dateTime, shortId } from '../lib/format'
import type { Service, Ticket, TicketStatus } from '../lib/types'
import { Avatar, Button, Card, ErrorText, Field, Modal, Select } from '../components/ui'
import { StatusBadge } from '../components/status-badge'

export function TicketDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: ticket, error, setData } = useFetch<Ticket>(`/tickets/${id}`)
  const [adding, setAdding] = useState(false)
  const [actionError, setActionError] = useState('')

  if (!ticket) return <ErrorText>{error}</ErrorText>

  const isTech = user?.role === 'TECHNICIAN'
  const canChangeStatus = user?.role === 'ADMIN' || isTech
  const canEditServices = isTech && ticket.status !== 'CLOSED'

  async function run(action: () => Promise<Ticket>) {
    setActionError('')
    try { setData(await action()) } catch (err) { setActionError((err as Error).message) }
  }

  const setStatus = (status: TicketStatus) =>
    run(() => api<Ticket>(`/tickets/${ticket.id}/status`, { method: 'PATCH', body: { status } }))
  const removeService = (itemId: string) =>
    run(() => api<Ticket>(`/tickets/${ticket.id}/services/${itemId}`, { method: 'DELETE' }))

  const main = ticket.services.filter((s) => !s.isAdditional)
  const extras = ticket.services.filter((s) => s.isAdditional)

  return (
    <>
      <Link to="/" className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-gray-300 hover:text-gray-200">
        <ArrowLeft size={14} /> Voltar
      </Link>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold text-brand-dark md:text-2xl">Chamado detalhado</h1>
        {canChangeStatus && (
          <div className="flex flex-wrap gap-2">
            {ticket.status !== 'OPEN' && user?.role === 'ADMIN' && (
              <Button variant="secondary" onClick={() => setStatus('OPEN')}><CircleHelp size={16} /> Reabrir</Button>
            )}
            {ticket.status === 'OPEN' && (
              <Button variant="secondary" onClick={() => setStatus('IN_PROGRESS')}><Clock2 size={16} /> Iniciar atendimento</Button>
            )}
            {ticket.status === 'IN_PROGRESS' && (
              <Button variant="secondary" onClick={() => setStatus('CLOSED')}><CircleCheck size={16} /> Encerrar</Button>
            )}
          </div>
        )}
      </div>
      <ErrorText>{actionError}</ErrorText>

      <div className="mt-2 grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-4">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-gray-300">{shortId(ticket.id)}</span>
              <StatusBadge status={ticket.status} />
            </div>
            <h2 className="mt-1 text-lg font-bold">{ticket.title}</h2>
            <p className="mt-5 text-xs font-bold text-gray-400">Descrição</p>
            <p className="text-sm">{ticket.description}</p>
            <p className="mt-5 text-xs font-bold text-gray-400">Categoria</p>
            <p className="text-sm">{main[0]?.title}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs font-bold text-gray-400">Criado em</p>{dateTime(ticket.createdAt)}</div>
              <div><p className="text-xs font-bold text-gray-400">Atualizado em</p>{dateTime(ticket.updatedAt)}</div>
            </div>
            <p className="mt-5 text-xs font-bold text-gray-400">Cliente</p>
            <p className="mt-1 flex items-center gap-2 text-sm"><Avatar name={ticket.client.name} avatar={ticket.client.avatar} size="sm" />{ticket.client.name}</p>
          </Card>

          {(isTech || extras.length > 0) && (
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-400">Serviços adicionais</h3>
                {canEditServices && <Button size="sm" onClick={() => setAdding(true)}><Plus size={14} /> Adicionar</Button>}
              </div>
              {extras.length === 0 && <p className="text-sm text-gray-400">Nenhum serviço adicional.</p>}
              {extras.map((s) => (
                <div key={s.id} className="flex items-center justify-between border-t border-gray-500 py-3 text-sm first:border-0">
                  <span>{s.title}</span>
                  <span className="flex items-center gap-3">
                    {currency(s.price)}
                    {canEditServices && (
                      <Button size="sm" variant="danger" onClick={() => removeService(s.id)} aria-label="Remover"><Trash2 size={14} /></Button>
                    )}
                  </span>
                </div>
              ))}
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <p className="text-xs font-bold text-gray-400">Técnico responsável</p>
          <div className="mt-3 flex items-center gap-3">
            <Avatar name={ticket.technician.name} avatar={ticket.technician.avatar} size="lg" />
            <div>
              <p className="font-bold">{ticket.technician.name}</p>
              <p className="text-xs text-gray-300">{ticket.technician.email}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2 text-sm">
            <p className="text-xs font-bold text-gray-400">Valores</p>
            {main.map((s) => (
              <div key={s.id} className="flex justify-between"><span>Preço base</span><span>{currency(s.price)}</span></div>
            ))}
            {extras.length > 0 && (
              <div className="flex justify-between">
                <span>Adicionais</span><span>{currency(extras.reduce((sum, s) => sum + s.price, 0))}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-gray-500 pt-3 font-bold">
              <span>Total</span><span>{currency(ticket.total)}</span>
            </div>
          </div>
        </Card>
      </div>

      {adding && (
        <AddServiceModal
          onClose={() => setAdding(false)}
          onAdd={(serviceId) => run(() => api<Ticket>(`/tickets/${ticket.id}/services`, { method: 'POST', body: { serviceId } })).then(() => setAdding(false))}
        />
      )}
    </>
  )
}

function AddServiceModal({ onClose, onAdd }: { onClose: () => void; onAdd: (id: string) => void }) {
  const { data: services } = useFetch<Service[]>('/services')
  const [serviceId, setServiceId] = useState('')
  return (
    <Modal title="Serviço adicional" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onAdd(serviceId) }} className="flex flex-col gap-5">
        <Field label="Serviço">
          <Select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required>
            <option value="">Selecione</option>
            {services?.map((s) => <option key={s.id} value={s.id}>{s.title} — {currency(s.price)}</option>)}
          </Select>
        </Field>
        <Button>Adicionar</Button>
      </form>
    </Modal>
  )
}
