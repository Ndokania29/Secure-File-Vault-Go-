import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { api } from '../api/client'

interface User {
  id: string
  email: string
  name?: string
  is_admin: boolean
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Check if user is authenticated on app start
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Validate token by making a request
      validateToken()
    } else {
      setLoading(false)
    }
  }, [])

  const validateToken = async () => {
    try {
      // Try to fetch user data to validate token
      const response = await api.get('/files')
      console.log('Token validation successful')
      
      // Decode JWT to get user info
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          setUser({
            id: payload.user_id || 'unknown',
            email: payload.email || 'unknown@email.com',
            is_admin: payload.is_admin || false
          })
        } catch (decodeError) {
          console.log('JWT decode error, using defaults')
          setUser({
            id: 'user-id',
            email: 'user@email.com',
            is_admin: false
          })
        }
      }
    } catch (error) {
      console.log('Token validation failed:', error)
      // Token is invalid, remove it
      localStorage.removeItem('token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    const response = await api.post('/login', { email, password })
    const { token } = response.data
    
    localStorage.setItem('token', token)
    
    // Decode JWT to get user info (simplified - in production use a JWT library)
    const payload = JSON.parse(atob(token.split('.')[1]))
    setUser({
      id: payload.user_id,
      email: email,
      is_admin: payload.is_admin || false
    })
  }

  const register = async (email: string, password: string) => {
    await api.post('/register', { email, password })
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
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
