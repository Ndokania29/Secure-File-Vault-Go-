import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

export default function Landing() {
  const nav = useNavigate()
  const { isAuthenticated } = useAuth()
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => { 
    setMounted(true)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-100 via-white to-emerald-100">
      <nav className="flex items-center justify-between max-w-6xl mx-auto px-6 py-4">
        <div className="heading font-bold text-xl">Dok's Vault</div>
        <div className="space-x-3">
          {isAuthenticated ? (
            <button onClick={()=>nav('/files')} className="px-4 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition">Go to Dashboard</button>
          ) : (
            <>
              <button onClick={()=>nav('/login')} className="px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition">Login</button>
              <button onClick={()=>nav('/register')} className="px-4 py-2 rounded-md bg-black text-white hover:bg-gray-800 transition">Register</button>
            </>
          )}
        </div>
      </nav>

      <header className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="heading text-4xl md:text-5xl font-extrabold leading-tight">
            Secure File Vault for Smart Work
          </h1>
          <p className="mt-4 text-gray-600">
            Deduplication, powerful search, and controlled sharing — all in one place. Upload, share,
            and save storage like a pro.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {isAuthenticated ? (
              <button onClick={()=>nav('/files')} className="px-5 py-3 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition">Go to Dashboard</button>
            ) : (
              <button onClick={()=>nav('/login')} className="px-5 py-3 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition">Get Started</button>
            )}
            <a href="#features" className="px-5 py-3 rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition">See Features</a>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <Stat num="10 MB" label="Free Quota"/>
            <Stat num="2 rps" label="Rate Limit"/>
            <Stat num="SHA-256" label="Dedup Hash"/>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
          <div className="aspect-[4/3] rounded-2xl bg-white/70 backdrop-blur border border-gray-200 shadow-xl p-6">
            <div className="h-3 w-24 bg-gray-200 rounded mb-4"></div>
            <motion.div animate={{ background: [
              'linear-gradient(135deg, #bbf7d0, #ddd6fe)',
              'linear-gradient(135deg, #ddd6fe, #bbf7d0)'
            ] }} transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }} className="h-40 rounded-md" />
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="h-14 bg-gray-100 rounded"/>
              <div className="h-14 bg-gray-100 rounded"/>
              <div className="h-14 bg-gray-100 rounded"/>
            </div>
          </div>
          <div className="absolute -bottom-6 -left-6 h-24 w-24 bg-emerald-300 rounded-full blur-2xl opacity-60"/>
          <div className="absolute -top-6 -right-6 h-24 w-24 bg-violet-300 rounded-full blur-2xl opacity-60"/>
        </motion.div>
      </header>

      <section id="features" className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold mb-6">Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Feature title="File Dedup" desc="Duplicate content isn’t stored again — we keep a single copy and add references."/>
          <Feature title="Powerful Search" desc="Filter by name, MIME type, size, and dates — combine filters for quick results."/>
          <Feature title="Flexible Sharing" desc="Share via public link or grant access to specific users only."/>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-gray-500">
        Made by Nivesh Dokania 
      </footer>
    </div>
  )
}

function Stat({ num, label }: { num: string; label: string }) {
  return (
    <div className="bg-white rounded-lg border p-4 shadow-sm">
      <div className="text-xl font-bold">{num}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  )
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm hover:shadow transition">
      <div className="font-semibold">{title}</div>
      <div className="text-sm text-gray-600 mt-1">{desc}</div>
    </div>
  )
}


