import { useState, type FormEvent } from 'react'
import { Ban, CircleCheck, PenLine, Plus } from 'lucide-react'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { currency } from '../lib/format'
import type { Service } from '../lib/types'
import { Button, Empty, ErrorText, Field, Input, Modal, PageTitle } from '../components/ui'

export function ServicesPage() {
  const { data: services, reload } = useFetch<Service[]>('/services')
  const [editing, setEditing] = useState<Service | 'new' | null>(null)

  async function toggle(s: Service) {
    await api(`/services/${s.id}/${s.active ? 'deactivate' : 'activate'}`, { method: 'PATCH' })
    reload()
  }

  return (
    <>
      <PageTitle action={<Button onClick={() => setEditing('new')}><Plus size={16} /> <span className="hidden sm:inline">Novo</span></Button>}>
        Serviços
      </PageTitle>
      {services?.length === 0 && <Empty>Nenhum serviço cadastrado.</Empty>}
      <div className="overflow-hidden rounded-[10px] border border-gray-500 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-gray-400">
            <tr className="border-b border-gray-500">
              <th className="p-3 font-bold">Título</th>
              <th className="p-3 font-bold">Valor</th>
              <th className="hidden p-3 font-bold sm:table-cell">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {services?.map((s) => (
              <tr key={s.id} className="border-b border-gray-500 last:border-0">
                <td className={`p-3 font-bold ${s.active ? '' : 'text-gray-400'}`}>{s.title}</td>
                <td className="p-3 whitespace-nowrap">{currency(s.price)}</td>
                <td className="hidden p-3 sm:table-cell">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${s.active ? 'bg-closed-light text-closed' : 'bg-open-light text-open'}`}>
                    {s.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="ghost" onClick={() => toggle(s)}>
                      {s.active ? <><Ban size={14} /> <span className="hidden sm:inline">Desativar</span></> : <><CircleCheck size={14} /> <span className="hidden sm:inline">Reativar</span></>}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setEditing(s)} aria-label="Editar"><PenLine size={14} /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <ServiceModal
          service={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload() }}
        />
      )}
    </>
  )
}

function ServiceModal({ service, onClose, onSaved }: { service: Service | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(service?.title ?? '')
  const [price, setPrice] = useState(service ? String(service.price) : '')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    try {
      const body = { title, price: Number(price.replace(',', '.')) }
      if (service) await api(`/services/${service.id}`, { method: 'PUT', body })
      else await api('/services', { method: 'POST', body })
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal title={service ? 'Editar serviço' : 'Cadastro de serviço'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Título"><Input placeholder="Nome do serviço" value={title} onChange={(e) => setTitle(e.target.value)} required /></Field>
        <Field label="Valor (R$)"><Input inputMode="decimal" placeholder="0,00" value={price} onChange={(e) => setPrice(e.target.value)} required /></Field>
        <ErrorText>{error}</ErrorText>
        <Button>Salvar</Button>
      </form>
    </Modal>
  )
}
