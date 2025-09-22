import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HardDrive, TrendingUp, Files, Users, Download, Share2 } from 'lucide-react'
import { stats } from '../api/endpoints'
import Layout from '@/components/Layout'
import { Card } from '@/components/ui/Card'

interface StatsData {
  total_used: number
  original_used: number
  storage_savings: number
  savings_percentage: number
}

export default function StatsPage() {
  const [data, setData] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const result = await stats()
      console.log('Stats response:', result) // Debug log
      setData(result)
    } catch (err) {
      console.error('Failed to load stats:', err)
      // Set default data to prevent crashes
      setData({
        total_used: 0,
        original_used: 0,
        storage_savings: 0,
        savings_percentage: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const CircularProgress = ({ percentage, size = 120, strokeWidth = 8 }: { 
    percentage: number, size?: number, strokeWidth?: number 
  }) => {
    const radius = (size - strokeWidth) / 2
    const circumference = radius * 2 * Math.PI
    const strokeDasharray = circumference
    const strokeDashoffset = circumference - (percentage / 100) * circumference

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-gray-200"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-emerald-600"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{Math.round(percentage)}%</div>
            <div className="text-xs text-gray-500">Used</div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="heading text-3xl font-bold text-gray-900">Storage Statistics</h1>
          <p className="text-gray-600 mt-2">Monitor your storage usage and savings</p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Used</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {data ? formatBytes(data.total_used) : '0 B'}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <HardDrive className="text-blue-600" size={24} />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Original Size</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {data ? formatBytes(data.original_used) : '0 B'}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Files className="text-purple-600" size={24} />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Space Saved</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-2">
                    {data ? formatBytes(data.storage_savings) : '0 B'}
                  </p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-lg">
                  <TrendingUp className="text-emerald-600" size={24} />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Efficiency</p>
                  <p className="text-2xl font-bold text-orange-600 mt-2">
                    {data ? `${Math.round(data.savings_percentage)}%` : '0%'}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Share2 className="text-orange-600" size={24} />
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Storage Usage Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-8">
              <h3 className="heading text-xl font-semibold text-gray-900 mb-6">Storage Quota</h3>
              <div className="flex items-center justify-center">
                <CircularProgress 
                  percentage={data ? (data.total_used / (10 * 1024 * 1024)) * 100 : 0} 
                  size={160}
                  strokeWidth={12}
                />
              </div>
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-600">
                  {data ? formatBytes(data.total_used) : '0 B'} of 10 MB used
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {data ? formatBytes(10 * 1024 * 1024 - data.total_used) : '10 MB'} remaining
                </p>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="p-8">
              <h3 className="heading text-xl font-semibold text-gray-900 mb-6">Deduplication Impact</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-purple-500 rounded"></div>
                    <span className="text-sm font-medium">Original Size</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {data ? formatBytes(data.original_used) : '0 B'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 bg-emerald-500 rounded"></div>
                    <span className="text-sm font-medium">After Deduplication</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {data ? formatBytes(data.total_used) : '0 B'}
                  </span>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-600">Space Saved</span>
                    <span className="text-lg font-bold text-emerald-600">
                      {data ? `${Math.round(data.savings_percentage)}%` : '0%'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {data ? formatBytes(data.storage_savings) : '0 B'} saved through deduplication
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-6">
            <h3 className="heading text-lg font-semibold text-gray-900 mb-4">How Deduplication Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Files className="text-blue-600" size={20} />
                </div>
                <h4 className="font-medium text-gray-900 mb-2">Content Analysis</h4>
                <p className="text-sm text-gray-600">
                  Files are analyzed using SHA-256 hashing to identify duplicate content
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <HardDrive className="text-emerald-600" size={20} />
                </div>
                <h4 className="font-medium text-gray-900 mb-2">Smart Storage</h4>
                <p className="text-sm text-gray-600">
                  Identical files are stored once with multiple references, saving space
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="text-purple-600" size={20} />
                </div>
                <h4 className="font-medium text-gray-900 mb-2">Efficiency Gains</h4>
                <p className="text-sm text-gray-600">
                  Automatic optimization reduces storage costs and improves performance
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </Layout>
  )
}
