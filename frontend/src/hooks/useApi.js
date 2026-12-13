import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'

/** Loads `path` and reloads when it changes. Old data stays visible while reloading. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '', path: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false // ignore a slow reply for a path we have already left
    api(path)
      .then((data) => !cancelled && setState({ data, error: '', path }))
      .catch((e) => !cancelled && setState((s) => ({ ...s, error: e.message, path })))
    return () => {
      cancelled = true
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data: state.data, error: state.error, loading: state.path !== path, reload }
}
