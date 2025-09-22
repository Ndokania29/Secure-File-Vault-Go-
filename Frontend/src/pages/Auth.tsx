import { useState } from 'react'
import { login, register } from '../api/endpoints'
import { useNavigate } from 'react-router-dom'

export default function AuthPage() {
  const nav = useNavigate()
  const [mode, setMode] = useState<'login'|'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    setLoading(true); setError(null)
    try {
      if (mode === 'register') await register({ email, password })
      await login({ email, password })
      // chalo dashboard pe
      nav('/files')
    } catch (e: any) {
      setError(e?.response?.data?.error || 'kuch to galat hua')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-violet-100 via-white to-emerald-100">
      <div className="w-full max-w-sm bg-white/80 backdrop-blur rounded-xl shadow p-6">
        <h1 className="heading text-2xl font-semibold mb-1">{mode === 'login' ? 'Login' : 'Register'}</h1>
        <p className="text-sm text-gray-500 mb-4">Secure access to your vault</p>
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <button disabled={loading} onClick={submit} className="w-full bg-black text-white rounded py-2">
            {loading ? 'thoda ruk...' : (mode === 'login' ? 'Login' : 'Register')}
          </button>
        </div>
        <div className="mt-4 text-sm text-center">
          {mode === 'login' ? (
            <button className="text-blue-600" onClick={()=>setMode('register')}>New here? Register</button>
          ) : (
            <button className="text-blue-600" onClick={()=>setMode('login')}>Already have account? Login</button>
          )}
        </div>
      </div>
    </div>
  )
}


