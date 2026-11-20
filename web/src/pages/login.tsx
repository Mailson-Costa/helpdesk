import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth'
import { Button, Card, ErrorText, Field, Input } from '../components/ui'
import { AuthLayout } from './auth-layout'

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold">Acesse o portal</h1>
            <p className="text-xs text-gray-300">Entre usando seu e-mail e senha cadastrados</p>
          </div>
          <Field label="E-mail"><Input type="email" placeholder="exemplo@mail.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <Field label="Senha"><Input type="password" placeholder="Digite sua senha" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
          <ErrorText>{error}</ErrorText>
          <Button disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</Button>
        </form>
      </Card>
      <Card>
        <h2 className="font-bold">Ainda não tem uma conta?</h2>
        <p className="mb-4 text-xs text-gray-300">Cadastre agora mesmo</p>
        <Link to="/cadastro"><Button variant="secondary" className="w-full">Criar conta</Button></Link>
      </Card>
    </AuthLayout>
  )
}
