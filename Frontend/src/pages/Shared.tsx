import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Download, Calendar, Eye } from 'lucide-react'
import { sharedWithMe } from '../api/endpoints'
import Layout from '../components/Layout'
import Card from '../components/ui/Card'

interface SharedFile {
  id: string
  file_id: string
  owner_id: string
  shared_with: string
  expires_at?: string
  created_at: string
}

export default function SharedPage() {
  const [files, setFiles] = useState<SharedFile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSharedFiles()
  }, [])

  const loadSharedFiles = async () => {
    try {
      const data = await sharedWithMe()
      setFiles(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load shared files:', err)
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric' 
    })
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="heading text-2xl font-bold text-gray-900">Shared With Me</h1>
            <p className="text-gray-500 mt-1">Files that others have shared with you</p>
          </div>
          <div className="text-sm text-gray-500">
            {files.length} files
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full"></div>
          </div>
        ) : files.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No shared files</h3>
            <p className="text-gray-500">Files shared with you will appear here</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {files.map((file, i) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card hover className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                        <Eye className="text-emerald-600" size={20} />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Shared File</h3>
                        <p className="text-sm text-gray-500">File ID: {file.file_id.slice(0, 8)}...</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} />
                            Shared {formatDate(file.created_at)}
                          </div>
                          {file.expires_at && (
                            <div>Expires {formatDate(file.expires_at)}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Download"
                      >
                        <Download size={16} />
                      </motion.button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
