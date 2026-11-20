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
