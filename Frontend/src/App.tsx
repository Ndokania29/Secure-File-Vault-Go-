import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import AuthPage from './pages/Auth'
import Landing from './pages/Landing'

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('token')
  const loc = useLocation()
  if (!token) return <Navigate to="/" state={{ from: loc }} replace />
  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing/>} />
      <Route path="/login" element={<AuthPage/>} />
      <Route path="/register" element={<AuthPage/>} />
      <Route path="/files" element={<RequireAuth><div className="p-6">files page coming</div></RequireAuth>} />
      <Route path="/stats" element={<RequireAuth><div className="p-6">stats page coming</div></RequireAuth>} />
      <Route path="*" element={<div className="p-6">404 yaar</div>} />
    </Routes>
  )
}

export default App


