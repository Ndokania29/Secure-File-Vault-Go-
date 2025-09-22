import { Route, Routes, Navigate } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<div className="p-6">login page coming</div>} />
      <Route path="/register" element={<div className="p-6">register page coming</div>} />
      <Route path="*" element={<div className="p-6">404 yaar</div>} />
    </Routes>
  )
}

export default App


