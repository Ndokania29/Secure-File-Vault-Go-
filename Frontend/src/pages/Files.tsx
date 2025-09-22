import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Download, Share2, Trash2, Eye, Calendar, HardDrive, Files, Link2 } from 'lucide-react'
import { getFiles, searchFiles, toggleShare, deleteFile, downloadUrl } from '../api/endpoints'
import Layout from '../components/Layout'

interface FileType {
  id: string
  original_name: string
  display_name: string
  is_public: boolean
  download_count: number
  created_at?: string
  CreatedAt?: string
  content: {
    file_size: number
    mime_type: string
    content_hash: string
    reference_count: number
  }
}

export default function FilesPage() {
  const [files, setFiles] = useState<FileType[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])

  // Filter states
  const [mimeFilter, setMimeFilter] = useState('')
  const [minSize, setMinSize] = useState('')
  const [maxSize, setMaxSize] = useState('')

  const loadedRef = useRef(false)
  useEffect(() => {
    if (loadedRef.current) return
    loadedRef.current = true
    loadFiles()
  }, [])

  const loadFiles = async () => {
    try {
      setLoading(true)
      const data = await getFiles()
      setFiles(data.files || [])
    } catch (err) {
      console.error('Failed to load files:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (searchQuery) params.query = searchQuery
      if (mimeFilter) params.mime_type = mimeFilter
      if (minSize) params.min_size = parseInt(minSize)
      if (maxSize) params.max_size = parseInt(maxSize)
      
      const data = await searchFiles(params)
      setFiles(data.files || [])
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleShare = async (fileId: string, currentState: boolean) => {
    try {
      await toggleShare(fileId, !currentState)
      setFiles(files.map(f => f.id === fileId ? { ...f, is_public: !currentState } : f))
    } catch (err) {
      console.error('Failed to toggle share:', err)
    }
  }

  const handleDelete = async (fileId: string) => {
    if (!confirm('Are you sure? This cannot be undone.')) return
    try {
      await deleteFile(fileId)
      setFiles(files.filter(f => f.id !== fileId))
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const hashCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    files.forEach(f => {
      const h = f.content.content_hash
      counts[h] = (counts[h] || 0) + 1
    })
    return counts
  }, [files])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (file: FileType) => {
    const dateStr = file.created_at || file.CreatedAt || ''
    if (!dateStr) return 'Unknown'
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
            <h1 className="heading text-2xl font-bold text-gray-900">Files</h1>
            <p className="text-gray-500 mt-1">Manage your uploaded files and folders</p>
          </div>
          <div className="text-sm text-gray-500">
            {files.length} files
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search files by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilterOpen(!filterOpen)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <Filter size={16} />
              Filters
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSearch}
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
            >
              Search
            </motion.button>
          </div>

          <AnimatePresence>
            {filterOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 pt-4 border-t border-gray-200 grid md:grid-cols-3 gap-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">MIME Type</label>
                  <input
                    type="text"
                    placeholder="e.g., image/jpeg"
                    value={mimeFilter}
                    onChange={(e) => setMimeFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min Size (bytes)</label>
                  <input
                    type="number"
                    placeholder="1024"
                    value={minSize}
                    onChange={(e) => setMinSize(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Size (bytes)</label>
                  <input
                    type="number"
                    placeholder="1048576"
                    value={maxSize}
                    onChange={(e) => setMaxSize(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Files Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500">Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Files className="text-gray-400" size={24} />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No files found</h3>
              <p className="text-gray-500">Upload some files to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Size</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Uploaded</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Downloads</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {files.map((file, i) => (
                    <motion.tr
                      key={file.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-emerald-100 rounded flex items-center justify-center">
                            <Eye className="text-emerald-600" size={16} />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{file.display_name}</div>
                            <div className="text-xs text-gray-500">{file.content.content_hash.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {formatFileSize(file.content.file_size)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                          {file.content.mime_type}
                        </span>
                        {hashCounts[file.content.content_hash] > 1 && (
                          <span className="ml-2 inline-flex px-2 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full">
                            dedup x{hashCounts[file.content.content_hash]}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          {formatDate(file)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {file.download_count}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          file.is_public 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {file.is_public ? 'Public' : 'Private'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => window.open(downloadUrl(file.id))}
                            className="p-1 text-gray-400 hover:text-blue-600 transition"
                            title="Download"
                          >
                            <Download size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleToggleShare(file.id, file.is_public)}
                            className="p-1 text-gray-400 hover:text-emerald-600 transition"
                            title="Toggle Share"
                          >
                            <Share2 size={16} />
                          </motion.button>
                          {file.is_public && (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => navigator.clipboard.writeText(downloadUrl(file.id))}
                              className="p-1 text-gray-400 hover:text-indigo-600 transition"
                              title="Copy Public Link"
                            >
                              <Link2 size={16} />
                            </motion.button>
                          )}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(file.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
