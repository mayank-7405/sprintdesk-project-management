import { createContext, useContext, useEffect, useState } from 'react'
import { api, tokenStore } from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // Only wait for the server when there is a saved token to check.
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()))
  const [error, setError] = useState('')

  const logout = () => {
    tokenStore.clear()
    setUser(null)
  }

  const startSession = ({ token, user: account }) => {
    tokenStore.set(token)
    setUser(account)
  }

  useEffect(() => {
    window.addEventListener('session-expired', logout)
    if (tokenStore.get()) {
      api('/auth/me')
        .then((data) => setUser(data.user))
        .catch((e) => e.status !== 401 && setError(e.message))
        .finally(() => setLoading(false))
    }
    return () => window.removeEventListener('session-expired', logout)
  }, [])

  const value = {
    user,
    setUser,
    loading,
    error,
    logout,
    startSession,
    login: async (body) => startSession(await api('/auth/login', { method: 'POST', body })),
    register: async (body) => startSession(await api('/auth/register', { method: 'POST', body })),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
