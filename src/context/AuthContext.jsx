import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { signIn as signInRequest, signUp as signUpRequest } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('recipe-book:user', null)

  const signIn = useCallback(async (email, password) => setUser(await signInRequest(email, password)), [setUser])
  const signUp = useCallback(async (data) => setUser(await signUpRequest(data)), [setUser])
  const logout = useCallback(() => setUser(null), [setUser])

  const value = useMemo(() => ({ user, signIn, signUp, logout }), [user, signIn, signUp, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
