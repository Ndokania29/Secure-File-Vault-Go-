import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import AuthPage from './pages/Auth'
import Landing from './pages/Landing'
import FilesPage from './pages/Files'
import StatsPage from './pages/Stats'
import SharedPage from './pages/Shared'
import { useAuth } from './context/AuthContext'

function RequireAuth({ children }: { children: JSX.Element }) {
  const { isAuthenticated, loading } = useAuth()
  const loc = useLocation()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full"></div>
      </div>
    )
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: loc }} replace />
  }
  
  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing/>} />
      <Route path="/login" element={<AuthPage/>} />
      <Route path="/register" element={<AuthPage/>} />
      <Route path="/files" element={<RequireAuth><FilesPage/></RequireAuth>} />
      <Route path="/stats" element={<RequireAuth><StatsPage/></RequireAuth>} />
      <Route path="/shared" element={<RequireAuth><SharedPage/></RequireAuth>} />
      <Route path="/folders" element={<RequireAuth><div className="p-6">folders page coming</div></RequireAuth>} />
      <Route path="*" element={<div className="p-6">404 yaar</div>} />
    </Routes>
  )
}

export default App


