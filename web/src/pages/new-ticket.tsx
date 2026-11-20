import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { currency } from '../lib/format'
import type { Service, Ticket, User } from '../lib/types'
import { Avatar, Button, Card, ErrorText, Field, Input, PageTitle, Select, Textarea } from '../components/ui'

export function NewTicketPage() {
  const navigate = useNavigate()
  const { data: services } = useFetch<Service[]>('/services')
  const { data: technicians } = useFetch<User[]>('/technicians')
  const [form, setForm] = useState({ title: '', description: '', serviceId: '', technicianId: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const currentHour = `${String(new Date().getHours()).padStart(2, '0')}:00`
  // Técnicos disponíveis agora aparecem primeiro
  const sortedTechs = useMemo(
    () => [...(technicians ?? [])].sort((a, b) => Number(b.availability.includes(currentHour)) - Number(a.availability.includes(currentHour))),
    [technicians, currentHour],
  )
  const service = services?.find((s) => s.id === form.serviceId)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.technicianId) return setError('Escolha um técnico')
    setError(''); setSaving(true)
    try {
      const ticket = await api<Ticket>('/tickets', { method: 'POST', body: form })
      navigate(`/chamados/${ticket.id}`)
    } catch (err) {
      setError((err as Error).message)
      setSaving(false)
    }
  }

  return (
    <>
      <PageTitle>Novo chamado</PageTitle>
      <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card className="flex flex-col gap-5">
          <div>
            <h2 className="font-bold">Informações</h2>
            <p className="text-xs text-gray-300">Configure as informações do chamado</p>
          </div>
          <Field label="Título">
            <Input placeholder="Digite um título para o chamado" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <Field label="Descrição">
            <Textarea placeholder="Descreva o que está acontecendo" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </Field>
          <Field label="Categoria de serviço">
            <Select value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })} required>
              <option value="">Selecione a categoria de atendimento</option>
              {services?.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </Select>
          </Field>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase text-gray-300">Técnico responsável</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {sortedTechs.map((t) => {
                const available = t.availability.includes(currentHour)
                const selected = form.technicianId === t.id
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setForm({ ...form, technicianId: t.id })}
                    className={`flex cursor-pointer items-center gap-3 rounded-[8px] border p-3 text-left transition ${selected ? 'border-brand bg-brand-light' : 'border-gray-500 hover:border-gray-400'}`}
                  >
                    <Avatar name={t.name} avatar={t.avatar} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{t.name}</p>
                      <p className={`text-xs ${available ? 'text-closed' : 'text-gray-400'}`}>
                        {available ? 'Disponível agora' : `${t.availability[0] ?? '--'} às ${t.availability.at(-1) ?? '--'}`}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </Card>

        <Card className="flex h-fit flex-col gap-4">
          <h2 className="font-bold">Resumo</h2>
          <div>
            <p className="text-xs font-bold text-gray-400">Categoria de serviço</p>
            <p className="text-sm">{service?.title ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400">Custo inicial</p>
            <p className="text-2xl font-bold">{service ? currency(service.price) : 'R$ 0,00'}</p>
          </div>
          <p className="text-xs text-gray-300">O chamado será enviado ao técnico escolhido. Serviços adicionais podem ser incluídos por ele durante o atendimento.</p>
          <ErrorText>{error}</ErrorText>
          <Button disabled={saving}>{saving ? 'Criando...' : 'Criar chamado'}</Button>
        </Card>
      </form>
    </>
  )
}
