import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/auth'
import { Layout } from './components/layout'
import { LoginPage } from './pages/login'
import { SignupPage } from './pages/signup'
import { ChangePasswordPage } from './pages/change-password'
import { TicketsPage } from './pages/tickets'
import { TicketDetailPage } from './pages/ticket-detail'
import { NewTicketPage } from './pages/new-ticket'
import { TechniciansPage } from './pages/technicians'
import { ClientsPage } from './pages/clients'
import { ServicesPage } from './pages/services'
import { FinancialPage } from './pages/financial'
import { EmployeesPage } from './pages/employees'

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return null

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<SignupPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  // Técnico com senha provisória precisa trocá-la antes de usar o sistema
  if (user.mustChangePassword) return <ChangePasswordPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<TicketsPage />} />
        <Route path="/chamados/:id" element={<TicketDetailPage />} />
        {user.role === 'CLIENT' && <Route path="/novo-chamado" element={<NewTicketPage />} />}
        {user.role === 'ADMIN' && (
          <>
            <Route path="/tecnicos" element={<TechniciansPage />} />
            <Route path="/clientes" element={<ClientsPage />} />
            <Route path="/servicos" element={<ServicesPage />} />
           
           <Route path="/funcionarios" element={<EmployeesPage />} />
            <Route path="/financeiro" element={<FinancialPage />} />
          </>
        )}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
