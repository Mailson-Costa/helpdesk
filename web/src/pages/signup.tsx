import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth'
import { api } from '../lib/api'
import { Button, Card, ErrorText, Field, Input } from '../components/ui'
import { AuthLayout } from './auth-layout'

export function SignupPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await api('/clients', { method: 'POST', body: form })
      await signIn(form.email, form.password)
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })

  return (
    <AuthLayout>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold">Crie sua conta</h1>
            <p className="text-xs text-gray-300">Informe seu nome, e-mail e senha</p>
          </div>
          <Field label="Nome"><Input placeholder="Digite o nome completo" value={form.name} onChange={set('name')} required /></Field>
          <Field label="E-mail"><Input type="email" placeholder="exemplo@mail.com" value={form.email} onChange={set('email')} required /></Field>
          <Field label="Senha"><Input type="password" minLength={6} placeholder="Mínimo de 6 dígitos" value={form.password} onChange={set('password')} required /></Field>
          <ErrorText>{error}</ErrorText>
          <Button disabled={loading}>{loading ? 'Cadastrando...' : 'Cadastrar'}</Button>
        </form>
      </Card>
      <Card>
        <h2 className="font-bold">Já tem uma conta?</h2>
        <p className="mb-4 text-xs text-gray-300">Entre agora mesmo</p>
        <Link to="/login"><Button variant="secondary" className="w-full">Acessar conta</Button></Link>
      </Card>
    </AuthLayout>
  )
}
