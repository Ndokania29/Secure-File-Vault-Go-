import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Files, Upload, BarChart3, Users, FolderOpen, LogOut, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import UploadModal from './UploadModal'

const navItems = [
  { icon: Files, label: 'Files', path: '/files' },
  { icon: BarChart3, label: 'Stats', path: '/stats' },
  { icon: Users, label: 'Shared', path: '/shared' },
  { icon: FolderOpen, label: 'Folders', path: '/folders' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const nav = useNavigate()
  const loc = useLocation()
  const { logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [uploadModalOpen, setUploadModalOpen] = useState(false)

  const handleLogout = () => {
    logout()
    nav('/', { replace: true })
  }

  const toggleTheme = () => {
    const el = document.documentElement
    el.classList.toggle('dark')
    localStorage.setItem('theme', el.classList.contains('dark') ? 'dark' : 'light')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <motion.div 
        initial={false}
        animate={{ width: sidebarOpen ? 256 : 80 }}
        className="fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-30"
      >
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-violet-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            {sidebarOpen && <span className="heading font-semibold">Dok's Vault</span>}
          </div>
        </div>

        <nav className="mt-8 px-4 space-y-2">
          {navItems.map(({ icon: Icon, label, path }) => (
            <motion.button
              key={path}
              onClick={() => nav(path)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                loc.pathname === path 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'hover:bg-gray-50 text-gray-600'
              }`}
            >
              <Icon size={20} />
              {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
            </motion.button>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div style={{ marginLeft: sidebarOpen ? 256 : 80 }} className="transition-all duration-200">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <div className="w-4 h-3 flex flex-col justify-between">
              <div className="h-0.5 bg-gray-600 rounded"></div>
              <div className="h-0.5 bg-gray-600 rounded"></div>
              <div className="h-0.5 bg-gray-600 rounded"></div>
            </div>
          </button>
          
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 hover:bg-gray-100 rounded-lg transition dark:hover:bg-neutral-800">
              <Sun className="hidden dark:block" size={16} />
              <Moon className="block dark:hidden" size={16} />
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setUploadModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
            >
              <Upload size={16} />
              Upload Files
            </motion.button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSuccess={() => {
          // Refresh files if on files page
          if (loc.pathname === '/files') {
            window.location.reload()
          }
        }}
      />
    </div>
  )
}
