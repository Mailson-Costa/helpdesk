import { useMemo, useState } from 'react'
import { CircleCheck, Clock2, Receipt, TrendingUp } from 'lucide-react'
import { useFetch } from '../lib/use-fetch'
import { currency } from '../lib/format'
import type { TicketStatus, User } from '../lib/types'
import { Card, Empty, ErrorText, Field, Input, PageTitle, Select } from '../components/ui'
import { statusConfig } from '../components/status-badge'

interface Bucket { quantity: number; total: number }
interface Report {
  summary: { tickets: number; total: number; received: number; pending: number; averageTicket: number }
  byStatus: Record<TicketStatus, Bucket>
  byService: { serviceId: string; title: string; active: boolean; main: Bucket; additional: Bucket; quantity: number; total: number; percent: number }[]
  byTechnician: { technicianId: string; name: string; tickets: number; total: number }[]
  byMonth: { month: string; tickets: number; total: number }[]
}

const monthLabel = (m: string) => {
  const [y, mm] = m.split('-').map(Number)
  const name = new Date(y, mm - 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
  return `${name}/${String(y).slice(2)}`
}

export function FinancialPage() {
  const [filters, setFilters] = useState({ from: '', to: '', status: '', technicianId: '' })
  const query = useMemo(() => {
    const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v))
    return p.toString() ? `?${p}` : ''
  }, [filters])

  const { data, error } = useFetch<Report>(`/reports/financial${query}`)
  const { data: technicians } = useFetch<User[]>('/technicians')
  const set = (key: keyof typeof filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters({ ...filters, [key]: e.target.value })

  const maxMonth = Math.max(1, ...(data?.byMonth.map((m) => m.total) ?? [1]))

  return (
    <>
      <PageTitle>Financeiro</PageTitle>

      <Card className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="De"><Input type="date" value={filters.from} onChange={set('from')} /></Field>
        <Field label="Até"><Input type="date" value={filters.to} onChange={set('to')} /></Field>
        <Field label="Status">
          <Select value={filters.status} onChange={set('status')}>
            <option value="">Todos</option>
            <option value="OPEN">Aberto</option>
            <option value="IN_PROGRESS">Em atendimento</option>
            <option value="CLOSED">Encerrado</option>
          </Select>
        </Field>
        <Field label="Técnico">
          <Select value={filters.technicianId} onChange={set('technicianId')}>
            <option value="">Todos</option>
            {technicians?.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
      </Card>

      <ErrorText>{error}</ErrorText>
      {data && (
        <div className="flex flex-col gap-6">
          {/* Resumo */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat icon={TrendingUp} label="Total em serviços" value={currency(data.summary.total)} hint={`${data.summary.tickets} chamados`} />
            <Stat icon={CircleCheck} label="Faturado (encerrados)" value={currency(data.summary.received)} tone="text-closed" />
            <Stat icon={Clock2} label="A receber (em aberto)" value={currency(data.summary.pending)} tone="text-progress" />
            <Stat icon={Receipt} label="Ticket médio" value={currency(data.summary.averageTicket)} />
          </div>

          {data.summary.tickets === 0 ? (
            <Empty>Nenhum chamado encontrado com esses filtros.</Empty>
          ) : (
            <>
              {/* Por categoria de serviço */}
              <Card>
                <h2 className="mb-4 font-bold">Por categoria de serviço</h2>
                <div className="flex flex-col gap-4">
                  {data.byService.map((s) => (
                    <div key={s.serviceId}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-bold">
                          {s.title}
                          {!s.active && <span className="ml-2 text-xs font-normal text-gray-400">(inativo)</span>}
                        </span>
                        <span className="whitespace-nowrap font-bold">{currency(s.total)}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-500">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${s.percent}%` }} />
                      </div>
                      <p className="mt-1 text-xs text-gray-300">
                        {s.quantity} {s.quantity === 1 ? 'vez' : 'vezes'} · {s.percent}% do total
                        {s.additional.quantity > 0 && ` · ${s.additional.quantity} como adicional (${currency(s.additional.total)})`}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Por status */}
                <Card>
                  <h2 className="mb-4 font-bold">Por status</h2>
                  {(['OPEN', 'IN_PROGRESS', 'CLOSED'] as TicketStatus[]).map((st) => {
                    const { label, icon: Icon, className } = statusConfig[st]
                    return (
                      <div key={st} className="flex items-center justify-between border-b border-gray-500 py-3 text-sm last:border-0">
                        <span className="flex items-center gap-2">
                          <span className={`flex size-7 items-center justify-center rounded-full ${className}`}><Icon size={14} /></span>
                          {label} <span className="text-xs text-gray-400">({data.byStatus[st].quantity})</span>
                        </span>
                        <span className="font-bold">{currency(data.byStatus[st].total)}</span>
                      </div>
                    )
                  })}
                </Card>

                {/* Por técnico */}
                <Card>
                  <h2 className="mb-4 font-bold">Por técnico</h2>
                  {data.byTechnician.map((t) => (
                    <div key={t.technicianId} className="flex items-center justify-between border-b border-gray-500 py-3 text-sm last:border-0">
                      <span>{t.name} <span className="text-xs text-gray-400">({t.tickets} {t.tickets === 1 ? 'chamado' : 'chamados'})</span></span>
                      <span className="font-bold">{currency(t.total)}</span>
                    </div>
                  ))}
                </Card>
              </div>

              {/* Por mês */}
              <Card>
                <h2 className="mb-4 font-bold">Por mês</h2>
                <div className="flex h-48 items-end gap-3 overflow-x-auto">
                  {data.byMonth.map((m) => (
                    <div key={m.month} className="flex h-full min-w-14 flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-[10px] font-bold">{currency(m.total)}</span>
                      <div className="w-full max-w-12 rounded-t-[5px] bg-brand" style={{ height: `${(m.total / maxMonth) * 100}%`, minHeight: 4 }} title={`${m.tickets} chamados`} />
                      <span className="text-xs capitalize text-gray-300">{monthLabel(m.month)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      )}
    </>
  )
}

function Stat({ icon: Icon, label, value, hint, tone = 'text-gray-200' }: {
  icon: typeof TrendingUp; label: string; value: string; hint?: string; tone?: string
}) {
  return (
    <Card className="!p-4">
      <p className="flex items-center gap-1.5 text-xs text-gray-300"><Icon size={14} /> {label}</p>
      <p className={`mt-2 text-lg font-bold md:text-xl ${tone}`}>{value}</p>
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
    </Card>
  )
}
