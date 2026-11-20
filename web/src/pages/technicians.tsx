import { useState, type FormEvent } from 'react'
import { PenLine, Plus } from 'lucide-react'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { ALL_HOURS } from '../lib/format'
import type { User } from '../lib/types'
import { Avatar, Button, Empty, ErrorText, Field, Input, Modal, PageTitle } from '../components/ui'

const DEFAULT_HOURS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00']

export function TechniciansPage() {
  const { data: technicians, reload } = useFetch<User[]>('/technicians')
  const [editing, setEditing] = useState<User | 'new' | null>(null)

  return (
    <>
      <PageTitle action={<Button onClick={() => setEditing('new')}><Plus size={16} /> <span className="hidden sm:inline">Novo</span></Button>}>
        Técnicos
      </PageTitle>
      {technicians?.length === 0 && <Empty>Nenhum técnico cadastrado.</Empty>}
      <div className="overflow-hidden rounded-[10px] border border-gray-500 bg-white">
        {technicians?.map((t) => (
          <div key={t.id} className="flex items-center gap-3 border-b border-gray-500 p-4 last:border-0">
            <Avatar name={t.name} avatar={t.avatar} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{t.name}</p>
              <p className="truncate text-xs text-gray-300">{t.email}</p>
            </div>
            <div className="hidden flex-wrap gap-1 lg:flex">
              {t.availability.slice(0, 4).map((h) => (
                <span key={h} className="rounded-full border border-gray-500 px-2 py-0.5 text-xs text-gray-300">{h}</span>
              ))}
              {t.availability.length > 4 && <span className="rounded-full border border-gray-500 px-2 py-0.5 text-xs text-gray-300">+{t.availability.length - 4}</span>}
            </div>
            <Button size="sm" variant="secondary" onClick={() => setEditing(t)} aria-label="Editar"><PenLine size={14} /></Button>
          </div>
        ))}
      </div>
      {editing && (
        <TechnicianModal
          technician={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload() }}
        />
      )}
    </>
  )
}

function TechnicianModal({ technician, onClose, onSaved }: { technician: User | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(technician?.name ?? '')
  const [email, setEmail] = useState(technician?.email ?? '')
  const [password, setPassword] = useState('')
  const [hours, setHours] = useState<string[]>(technician?.availability ?? DEFAULT_HOURS)
  const [error, setError] = useState('')

  const toggle = (h: string) => setHours((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h].sort()))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (technician) {
        await api(`/technicians/${technician.id}`, { method: 'PUT', body: { name, email } })
        await api(`/technicians/${technician.id}/availability`, { method: 'PATCH', body: { availability: hours } })
      } else {
        await api('/technicians', { method: 'POST', body: { name, email, password, availability: hours } })
      }
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal title={technician ? 'Editar técnico' : 'Novo técnico'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        {!technician && (
          <Field label="Senha provisória">
            <Input type="password" minLength={6} placeholder="Mínimo de 6 dígitos" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
        )}
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase text-gray-300">Horários de atendimento</p>
          <div className="flex flex-wrap gap-2">
            {ALL_HOURS.map((h) => (
              <button
                type="button"
                key={h}
                onClick={() => toggle(h)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition ${
                  hours.includes(h) ? 'border-brand bg-brand text-white' : 'border-gray-500 text-gray-300'
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
        <ErrorText>{error}</ErrorText>
        <Button>Salvar</Button>
      </form>
    </Modal>
  )
}
