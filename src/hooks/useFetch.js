import { useCallback, useEffect, useState } from 'react'

// Custom hook 1: runs a service call and exposes data / isLoading / error / refetch.
// `fetcher` must be stable (a service function or a useCallback) and receives an AbortSignal.
// Option pollMs: refetch silently every N ms (used for live comments and chat).
function useFetch(fetcher, { pollMs = 0 } = {}) {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetcher(controller.signal)
      .then((result) => {
        setData(result)
        setError(null)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError('Could not load data. Is the API running on port 3001?')
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [fetcher, version])

  const refetch = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    if (!pollMs) return undefined
    const timer = setInterval(refetch, pollMs)
    return () => clearInterval(timer)
  }, [pollMs, refetch])

  return { data, isLoading, error, refetch }
}

export default useFetch
