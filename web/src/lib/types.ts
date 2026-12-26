export type Role = 'ADMIN' | 'TECHNICIAN' | 'CLIENT'
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  avatar: string | null
  availability: string[]
  mustChangePassword: boolean
  createdAt: string
}

export interface Service {
  id: string
  title: string
  price: number
  active: boolean
}

export interface TicketServiceItem {
  id: string
  serviceId: string
  title: string
  price: number
  isAdditional: boolean
}

export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  createdAt: string
  updatedAt: string
  client: User
  technician: User
  services: TicketServiceItem[]
  total: number
}

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE'

export interface Company {
  id: string
  name: string
  cnpj: string | null
  employeesCount: number
}

export interface Employee {
  id: string
  name: string
  cpf: string
  phone: string
  email: string
  position: string
  companyId: string
  company: { id: string; name: string }
  admissionDate: string
  status: EmployeeStatus
  userId: string | null
  user: { id: string; name: string; email: string; role: Role } | null
  createdAt: string
  updatedAt: string
}