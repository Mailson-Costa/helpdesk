import { useState, type FormEvent } from 'react'
import { useAuth } from '../contexts/auth'
import { api } from '../lib/api'
import { Button, Card, ErrorText, Field, Input } from '../components/ui'
import { AuthLayout } from './auth-layout'

// Primeiro acesso do técnico: precisa trocar a senha provisória
export function ChangePasswordPage() {
  const { refreshUser, signOut } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await api('/profile/password', { method: 'PATCH', body: { currentPassword, newPassword } })
      await refreshUser()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <AuthLayout>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold">Crie sua nova senha</h1>
            <p className="text-xs text-gray-300">Este é seu primeiro acesso. Troque a senha provisória enviada pelo administrador.</p>
          </div>
          <Field label="Senha provisória"><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></Field>
          <Field label="Nova senha"><Input type="password" minLength={6} placeholder="Mínimo de 6 dígitos" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></Field>
          <ErrorText>{error}</ErrorText>
          <Button>Salvar nova senha</Button>
          <Button type="button" variant="ghost" onClick={signOut}>Sair</Button>
        </form>
      </Card>
    </AuthLayout>
  )
}
