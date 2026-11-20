import { useState, type FormEvent } from 'react'
import { PenLine, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import type { User } from '../lib/types'
import { Avatar, Button, Empty, ErrorText, Field, Input, Modal, PageTitle } from '../components/ui'

export function ClientsPage() {
  const { data: clients, reload } = useFetch<User[]>('/clients')
  const [editing, setEditing] = useState<User | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)

  return (
    <>
      <PageTitle>Clientes</PageTitle>
      {clients?.length === 0 && <Empty>Nenhum cliente cadastrado.</Empty>}
      <div className="overflow-hidden rounded-[10px] border border-gray-500 bg-white">
        {clients?.map((c) => (
          <div key={c.id} className="flex items-center gap-3 border-b border-gray-500 p-4 last:border-0">
            <Avatar name={c.name} avatar={c.avatar} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{c.name}</p>
              <p className="truncate text-xs text-gray-300">{c.email}</p>
            </div>
            <Button size="sm" variant="danger" onClick={() => setDeleting(c)} aria-label="Excluir"><Trash2 size={14} /></Button>
            <Button size="sm" variant="secondary" onClick={() => setEditing(c)} aria-label="Editar"><PenLine size={14} /></Button>
          </div>
        ))}
      </div>

      {editing && <EditClientModal client={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload() }} />}
      {deleting && (
        <Modal title="Excluir cliente" onClose={() => setDeleting(null)}>
          <p className="text-sm">
            Deseja realmente excluir <b>{deleting.name}</b>? <br />
            Todos os chamados deste cliente serão excluídos e esta ação não pode ser desfeita.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>Cancelar</Button>
            <Button
              variant="danger"
              onClick={async () => {
                await api(`/clients/${deleting.id}`, { method: 'DELETE' })
                setDeleting(null)
                reload()
              }}
            >
              Sim, excluir
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}

function EditClientModal({ client, onClose, onSaved }: { client: User; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(client.name)
  const [email, setEmail] = useState(client.email)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    try {
      await api(`/clients/${client.id}`, { method: 'PUT', body: { name, email } })
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal title="Cliente" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <ErrorText>{error}</ErrorText>
        <Button>Salvar</Button>
      </form>
    </Modal>
  )
}
