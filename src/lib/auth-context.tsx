'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'
import Cookies from 'js-cookie'
import type { User, AuthState } from '@/lib/types'
import api from '@/lib/axios'

interface JwtPayload {
  id: number
  name: string
  role: string
  sub: string
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string, keepSignedIn?: boolean) => Promise<boolean>
  logout: () => void
  register: (email: string, password: string, name: string) => Promise<boolean>
  updateUser: (data: Partial<User>) => void
  refreshToken: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(() => {
    if (typeof window !== 'undefined') {
      const token = Cookies.get('token')
      if (token) {
        try {
          const decoded = jwtDecode<JwtPayload>(token)
          return {
            user: {
              id: String(decoded.id),
              email: decoded.sub,
              name: decoded.name,
              role: decoded.role.toLowerCase() as 'user' | 'admin',
              createdAt: new Date(),
            },
            isAuthenticated: true,
            isLoading: false,
          }
        } catch {
          Cookies.remove('token')
        }
      }
    }
    return { user: null, isAuthenticated: false, isLoading: false }
  })

  const login = useCallback(
    async (email: string, password: string, keepSignedIn = false): Promise<boolean> => {
      setAuthState((prev) => ({ ...prev, isLoading: true }))
      try {
        const res = await api.post('/auth/signin', { email, password, keepSignedIn })
        const token = res.data.token

        Cookies.set('token', token, { expires: keepSignedIn ? 30 : 1 })

        const decoded = jwtDecode<JwtPayload>(token)
        setAuthState({
          user: {
            id: String(decoded.id),
            email: decoded.sub,
            name: decoded.name,
            role: decoded.role.toLowerCase() as 'user' | 'admin',
            createdAt: new Date(),
          },
          isAuthenticated: true,
          isLoading: false,
        })
        return true
      } catch {
        setAuthState((prev) => ({ ...prev, isLoading: false }))
        return false
      }
    },
    []
  )

  const logout = useCallback(() => {
    Cookies.remove('token')
    setAuthState({ user: null, isAuthenticated: false, isLoading: false })
  }, [])

  const register = useCallback(
    async (email: string, password: string, name: string): Promise<boolean> => {
      setAuthState((prev) => ({ ...prev, isLoading: true }))
      try {
        const res = await api.post('/auth/signup', { email, password, name })
        const token = res.data.token
        Cookies.set('token', token, { expires: 1 })

        const decoded = jwtDecode<JwtPayload>(token)
        setAuthState({
          user: {
            id: String(decoded.id),
            email: decoded.sub,
            name: decoded.name,
            role: decoded.role.toLowerCase() as 'user' | 'admin',
            createdAt: new Date(),
          },
          isAuthenticated: true,
          isLoading: false,
        })
        return true
      } catch {
        setAuthState((prev) => ({ ...prev, isLoading: false }))
        return false
      }
    },
    []
  )

  const updateUser = useCallback((data: Partial<User>) => {
    setAuthState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...data } : null,
    }))
  }, [])

  const refreshToken = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh-token')
      const newToken = res.data.token

      const currentToken = Cookies.get('token')
      const isKeepSignedIn = currentToken
        ? jwtDecode<JwtPayload & { exp: number; iat: number }>(currentToken).exp -
            jwtDecode<JwtPayload & { exp: number; iat: number }>(currentToken).iat >
          60 * 60 * 24 * 2
        : false

      Cookies.set('token', newToken, { expires: isKeepSignedIn ? 30 : 1 })

      const decoded = jwtDecode<JwtPayload>(newToken)
      setAuthState((prev) => ({
        ...prev,
        user: {
          id: String(decoded.id),
          email: decoded.sub,
          name: decoded.name,
          role: decoded.role.toLowerCase() as 'user' | 'admin',
          createdAt: prev.user?.createdAt ?? new Date(),
        },
      }))
    } catch {}
  }, [])

  return (
    <AuthContext.Provider
      value={{ ...authState, login, logout, register, updateUser, refreshToken }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
