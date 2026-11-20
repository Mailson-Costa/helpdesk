import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken } from '../lib/api'
import type { User } from '../lib/types'

interface AuthContextData {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
  setUser: (user: User) => void
}

const AuthContext = createContext({} as AuthContextData)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    if (!getToken()) return
    setUser(await api<User>('/profile'))
  }, [])

  useEffect(() => {
    refreshUser().catch(() => setToken(null)).finally(() => setLoading(false))
  }, [refreshUser])

  async function signIn(email: string, password: string) {
    const data = await api<{ token: string; user: User }>('/sessions', {
      method: 'POST',
      body: { email, password },
    })
    setToken(data.token)
    setUser(data.user)
  }

  function signOut() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
