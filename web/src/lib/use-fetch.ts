import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// Busca dados da API e oferece um reload depois de alterações
export function useFetch<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    try {
      setData(await api<T>(path))
      setError('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => { reload() }, [reload])

  return { data, error, loading, reload, setData }
}
