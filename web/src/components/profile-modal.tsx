import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trash2, Upload } from 'lucide-react'
import { useAuth } from '../contexts/auth'
import { api } from '../lib/api'
import type { User } from '../lib/types'
import { Avatar, Button, ErrorText, Field, Input, Modal } from './ui'

const updatePath = { ADMIN: 'admins', TECHNICIAN: 'technicians', CLIENT: 'clients' } as const

export function ProfileModal({ onClose }: { onClose: () => void }) {
  const { user, setUser, signOut } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [tab, setTab] = useState<'perfil' | 'senha'>('perfil')
  const [name, setName] = useState(user!.name)
  const [email, setEmail] = useState(user!.email)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  if (!user) return null
  const canUploadAvatar = user.role !== 'ADMIN'

  async function run(action: () => Promise<void>) {
    setError(''); setMessage(''); setSaving(true)
    try { await action() } catch (err) { setError((err as Error).message) } finally { setSaving(false) }
  }

  function saveProfile(e: FormEvent) {
    e.preventDefault()
    run(async () => {
      const updated = await api<User>(`/${updatePath[user!.role]}/${user!.id}`, { method: 'PUT', body: { name, email } })
      setUser(updated)
      setMessage('Perfil atualizado!')
    })
  }

  function savePassword(e: FormEvent) {
    e.preventDefault()
    run(async () => {
      await api('/profile/password', { method: 'PATCH', body: { currentPassword, newPassword } })
      setCurrentPassword(''); setNewPassword('')
      setMessage('Senha alterada!')
    })
  }

  function uploadAvatar(file?: File) {
    if (!file) return
    const form = new FormData()
    form.append('avatar', file)
    run(async () => setUser(await api<User>('/profile/avatar', { method: 'PATCH', body: form })))
  }

  function deleteAccount() {
    if (!confirm('Excluir sua conta? Todos os seus chamados também serão excluídos.')) return
    run(async () => {
      await api(`/clients/${user!.id}`, { method: 'DELETE' })
      signOut()
      navigate('/login')
    })
  }

  return (
    <Modal title="Perfil" onClose={onClose}>
      <div className="mb-6 flex gap-2">
        {(['perfil', 'senha'] as const).map((t) => (
          <Button key={t} size="sm" variant={tab === t ? 'primary' : 'secondary'} onClick={() => { setTab(t); setError(''); setMessage('') }}>
            {t === 'perfil' ? 'Dados' : 'Alterar senha'}
          </Button>
        ))}
      </div>

      {tab === 'perfil' ? (
        <form onSubmit={saveProfile} className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} avatar={user.avatar} size="lg" />
            {canUploadAvatar && (
              <>
                <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                  <Upload size={14} /> Nova imagem
                </Button>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadAvatar(e.target.files?.[0])} />
              </>
            )}
          </div>
          <Field label="Nome"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
          <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>

          {user.role === 'TECHNICIAN' && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase text-gray-300">Disponibilidade</p>
              <div className="flex flex-wrap gap-2">
                {user.availability.map((h) => (
                  <span key={h} className="rounded-full border border-gray-500 px-3 py-1 text-xs font-bold text-gray-300">{h}</span>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-400">Os horários são definidos pelo administrador.</p>
            </div>
          )}

          <ErrorText>{error}</ErrorText>
          {message && <p className="text-xs text-closed">{message}</p>}
          <Button disabled={saving}>Salvar</Button>
          {user.role === 'CLIENT' && (
            <Button type="button" variant="danger" onClick={deleteAccount}>
              <Trash2 size={16} /> Excluir minha conta
            </Button>
          )}
        </form>
      ) : (
        <form onSubmit={savePassword} className="flex flex-col gap-5">
          <Field label="Senha atual"><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></Field>
          <Field label="Nova senha"><Input type="password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Mínimo de 6 dígitos" required /></Field>
          <ErrorText>{error}</ErrorText>
          {message && <p className="text-xs text-closed">{message}</p>}
          <Button disabled={saving}>Salvar senha</Button>
        </form>
      )}
    </Modal>
  )
}
