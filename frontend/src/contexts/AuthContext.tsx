import { createContext, useContext, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getStoredToken, setStoredToken } from '../api/client'
import { queryKeys, useCurrentUserQuery } from '../api/hooks'
import type { User } from '../types/api'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const hasToken = Boolean(getStoredToken())
  const { data, isLoading, isError } = useCurrentUserQuery()

  const user = isError || !hasToken ? null : (data?.user ?? null)

  const logout = () => {
    setStoredToken(null)
    queryClient.removeQueries({ queryKey: queryKeys.me })
    queryClient.invalidateQueries({ queryKey: ['reports'] })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: hasToken && isLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider')
  }
  return ctx
}
