export const currency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit',
  })

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

// Gera um código curto para mostrar no card (ex.: 00A3F)
export const shortId = (id: string) => id.slice(0, 5).toUpperCase()

// Horários possíveis para os técnicos (07:00 a 23:00)
export const ALL_HOURS = Array.from({ length: 17 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`)

export const roleLabel = { ADMIN: 'Admin', TECHNICIAN: 'Técnico', CLIENT: 'Cliente' } as const

// "11144477735" -> "111.444.777-35"
export const formatCpf = (cpf: string) =>
  cpf.length === 11 ? `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}` : cpf

// "85999990001" -> "(85) 99999-0001"; 10 dígitos -> "(85) 3333-0001"
export const formatPhone = (phone: string) => {
  if (phone.length === 11) return `(${phone.slice(0, 2)}) ${phone.slice(2, 7)}-${phone.slice(7)}`
  if (phone.length === 10) return `(${phone.slice(0, 2)}) ${phone.slice(2, 6)}-${phone.slice(6)}`
  return phone
}

// "2024-01-15" -> "15/01/2024" (sem passar por Date, para não mudar com o fuso)
export const formatDate = (isoDate: string) => {
  const [year, month, day] = isoDate.slice(0, 10).split('-')
  return day && month && year ? `${day}/${month}/${year}` : isoDate
}

export const employeeStatusLabel = { ACTIVE: 'Ativo', INACTIVE: 'Inativo' } as const
// Máscaras de digitação: só aceitam dígitos, limitam a quantidade
// e colocam a pontuação enquanto a pessoa digita.
// "11144477735999" -> "111.444.777-35" (corta o excesso)
export const maskCpf = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

// "85999990001999" -> "(85) 99999-0001" (corta o excesso)
export const maskPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : digits
  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)
  const splitAt = rest.length > 8 ? 5 : 4
  return rest.length > splitAt
    ? `(${ddd}) ${rest.slice(0, splitAt)}-${rest.slice(splitAt)}`
    : `(${ddd}) ${rest}`
}
