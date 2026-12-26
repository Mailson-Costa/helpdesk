import { useEffect, useState, type FormEvent } from 'react'
import { Eye, PenLine, Plus, Search, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { useFetch } from '../lib/use-fetch'
import { employeeStatusLabel, formatCpf, formatDate, formatPhone, maskCpf, maskPhone } from '../lib/format'
import type { Company, Employee, EmployeeStatus } from '../lib/types'
import { Avatar, Button, Empty, ErrorText, Field, Input, Modal, PageTitle, Select } from '../components/ui'

function StatusBadge({ status }: { status: EmployeeStatus }) {
  const className = status === 'ACTIVE' ? 'bg-closed-light text-closed' : 'bg-open-light text-open'
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${className}`}>
      {employeeStatusLabel[status]}
    </span>
  )
}

export function EmployeesPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'' | EmployeeStatus>('')
  const [query, setQuery] = useState('')
  const { data: employees, error, reload } = useFetch<Employee[]>(`/employees${query}`)
  const { data: companies, reload: reloadCompanies } = useFetch<Company[]>('/companies')
  const [editing, setEditing] = useState<Employee | 'new' | null>(null)
  const [viewing, setViewing] = useState<Employee | null>(null)
  const [deleting, setDeleting] = useState<Employee | null>(null)

  // Busca com pequena espera, para não chamar a API a cada tecla
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      if (status) params.set('status', status)
      const qs = params.toString()
      setQuery(qs ? `?${qs}` : '')
    }, 300)
    return () => clearTimeout(timer)
  }, [search, status])

  async function handleDelete() {
    if (!deleting) return
    await api(`/employees/${deleting.id}`, { method: 'DELETE' })
    setDeleting(null)
    reload()
  }

  const actions = (e: Employee) => (
    <div className="flex gap-1">
      <Button size="sm" variant="secondary" onClick={() => setViewing(e)} aria-label="Consultar"><Eye size={14} /></Button>
      <Button size="sm" variant="secondary" onClick={() => setEditing(e)} aria-label="Editar"><PenLine size={14} /></Button>
      <Button size="sm" variant="danger" onClick={() => setDeleting(e)} aria-label="Excluir"><Trash2 size={14} /></Button>
    </div>
  )

  return (
    <>
      <PageTitle action={<Button onClick={() => setEditing('new')}><Plus size={16} /> <span className="hidden sm:inline">Novo funcionário</span></Button>}>
        Funcionários
      </PageTitle>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, CPF, e-mail, cargo ou empresa"
            className="h-10 w-full rounded-[5px] border border-gray-500 bg-white pl-9 pr-3 text-sm text-gray-200 outline-none placeholder:text-gray-400 focus:border-brand"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as '' | EmployeeStatus)}
          className="h-10 rounded-[5px] border border-gray-500 bg-white px-3 text-sm text-gray-200 outline-none focus:border-brand"
          aria-label="Filtrar por status"
        >
          <option value="">Todos os status</option>
          <option value="ACTIVE">Ativos</option>
          <option value="INACTIVE">Inativos</option>
        </select>
      </div>

      <ErrorText>{error}</ErrorText>
      {employees?.length === 0 && <Empty>Nenhum funcionário encontrado.</Empty>}

      {employees && employees.length > 0 && (
        <>
          {/* Tabela (ecrãs maiores) */}
          <div className="hidden overflow-x-auto rounded-[10px] border border-gray-500 bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-500 text-[10px] uppercase text-gray-300">
                  <th className="px-4 py-3 font-bold">Funcionário</th>
                  <th className="px-4 py-3 font-bold">Cargo</th>
                  <th className="px-4 py-3 font-bold">Empresa</th>
                  <th className="px-4 py-3 font-bold">Admissão</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id} className="border-b border-gray-500 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={e.name} />
                        <div className="min-w-0">
                          <p className="truncate font-bold">{e.name}</p>
                          <p className="truncate text-xs text-gray-300">{formatCpf(e.cpf)} · {e.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{e.position}</td>
                    <td className="px-4 py-3">{e.company.name}</td>
                    <td className="px-4 py-3">{formatDate(e.admissionDate)}</td>
                    <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                    <td className="px-4 py-3">{actions(e)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cartões (mobile) */}
          <div className="flex flex-col gap-3 md:hidden">
            {employees.map((e) => (
              <div key={e.id} className="rounded-[10px] border border-gray-500 bg-white p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={e.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{e.name}</p>
                    <p className="truncate text-xs text-gray-300">{e.position} · {e.company.name}</p>
                  </div>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-2 text-xs text-gray-300">{formatCpf(e.cpf)} · {formatPhone(e.phone)}</p>
                <div className="mt-3 flex justify-end">{actions(e)}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {viewing && <EmployeeDetail employee={viewing} onClose={() => setViewing(null)} />}
      {editing && (
        <EmployeeModal
          employee={editing === 'new' ? null : editing}
          companies={companies ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); reloadCompanies() }}
        />
      )}
      {deleting && (
        <Modal title="Excluir funcionário" onClose={() => setDeleting(null)}>
          <p className="text-sm">
            Tem certeza que deseja excluir <strong>{deleting.name}</strong>? Esta ação não pode ser desfeita.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleting(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete}>Excluir</Button>
          </div>
        </Modal>
      )}
    </>
  )
}

function EmployeeDetail({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const rows: [string, string][] = [
    ['Nome', employee.name],
    ['CPF', formatCpf(employee.cpf)],
    ['Telefone', formatPhone(employee.phone)],
    ['E-mail', employee.email],
    ['Cargo', employee.position],
    ['Empresa', employee.company.name],
    ['Data de admissão', formatDate(employee.admissionDate)],
    ['Status', employeeStatusLabel[employee.status]],
    ...(employee.user ? [['Conta ligada', employee.user.email] as [string, string]] : []),
  ]
  return (
    <Modal title="Funcionário" onClose={onClose}>
      <dl className="flex flex-col gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-b border-gray-500 pb-2 last:border-0">
            <dt className="text-[10px] font-bold uppercase text-gray-300">{label}</dt>
            <dd className="text-right text-sm font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  )
}

const NEW_COMPANY = '__new__'

function EmployeeModal({
  employee, companies, onClose, onSaved,
}: {
  employee: Employee | null
  companies: Company[]
  onClose: () => void
  onSaved: () => void
}) {
  const [name, setName] = useState(employee?.name ?? '')
  const [cpf, setCpf] = useState(employee ? formatCpf(employee.cpf) : '')
  const [phone, setPhone] = useState(employee ? formatPhone(employee.phone) : '')
  const [email, setEmail] = useState(employee?.email ?? '')
  const [position, setPosition] = useState(employee?.position ?? '')
  const [companyId, setCompanyId] = useState(employee?.companyId ?? companies[0]?.id ?? NEW_COMPANY)
  const [newCompany, setNewCompany] = useState('')
  const [admissionDate, setAdmissionDate] = useState(employee?.admissionDate ?? '')
  const [status, setStatus] = useState<EmployeeStatus>(employee?.status ?? 'ACTIVE')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      let selectedCompanyId = companyId
      if (companyId === NEW_COMPANY) {
        const created = await api<Company>('/companies', { method: 'POST', body: { name: newCompany } })
        selectedCompanyId = created.id
      }
      const body = { name, cpf, phone, email, position, companyId: selectedCompanyId, admissionDate, status }
      if (employee) await api(`/employees/${employee.id}`, { method: 'PUT', body })
      else await api('/employees', { method: 'POST', body })
      onSaved()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={employee ? 'Editar funcionário' : 'Novo funcionário'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="CPF"><Input value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))} placeholder="000.000.000-00" required /></Field>
          <Field label="Telefone"><Input value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} placeholder="(85) 99999-0000" required /></Field>
        </div>
        <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label="Cargo"><Input value={position} onChange={(e) => setPosition(e.target.value)} required /></Field>
        <Field label="Empresa">
          <Select value={companyId} onChange={(e) => setCompanyId(e.target.value)} required>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value={NEW_COMPANY}>+ Nova empresa…</option>
          </Select>
        </Field>
        {companyId === NEW_COMPANY && (
          <Field label="Nome da nova empresa">
            <Input value={newCompany} onChange={(e) => setNewCompany(e.target.value)} required />
          </Field>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Data de admissão">
            <Input type="date" value={admissionDate} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setAdmissionDate(e.target.value)} required />
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as EmployeeStatus)}>
              <option value="ACTIVE">Ativo</option>
              <option value="INACTIVE">Inativo</option>
            </Select>
          </Field>
        </div>
        <ErrorText>{error}</ErrorText>
        <Button disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</Button>
      </form>
    </Modal>
  )
}