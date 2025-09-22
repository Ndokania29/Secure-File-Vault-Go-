import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, File, CheckCircle, AlertCircle } from 'lucide-react'
import { uploadFile } from '../api/endpoints'
import { Button } from '@/components/ui/Button'

interface UploadModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

interface UploadState {
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'success' | 'error'
  error?: string
}

export default function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const [dragOver, setDragOver] = useState(false)
  const [uploads, setUploads] = useState<UploadState[]>([])
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragOver(true)
    } else if (e.type === 'dragleave') {
      setDragOver(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files))
    }
  }

  const handleFiles = (files: File[]) => {
    const newUploads = files.map(file => ({
      file,
      progress: 0,
      status: 'pending' as const
    }))
    setUploads(prev => [...prev, ...newUploads])
    
    // Start uploads
    newUploads.forEach((upload, index) => {
      uploadSingleFile(upload.file, uploads.length + index)
    })
  }

  const uploadSingleFile = async (file: File, index: number) => {
    setUploads(prev => prev.map((upload, i) => 
      i === index ? { ...upload, status: 'uploading', progress: 0 } : upload
    ))

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploads(prev => prev.map((upload, i) => 
        i === index && upload.status === 'uploading' 
          ? { ...upload, progress: Math.min(upload.progress + Math.random() * 30, 90) }
          : upload
      ))
    }, 200)

    try {
      console.log('Uploading file:', file.name, file.size, file.type)
      const result = await uploadFile(file)
      console.log('Upload result:', result)
      clearInterval(progressInterval)
      setUploads(prev => prev.map((upload, i) => 
        i === index ? { ...upload, status: 'success', progress: 100 } : upload
      ))
    } catch (error: any) {
      console.error('Upload error:', error)
      clearInterval(progressInterval)
      setUploads(prev => prev.map((upload, i) => 
        i === index ? { 
          ...upload, 
          status: 'error', 
          progress: 0,
          error: error?.response?.data?.error || error?.message || 'Upload failed'
        } : upload
      ))
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleClose = () => {
    setUploads([])
    onClose()
    onSuccess()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="heading text-xl font-semibold text-gray-900">Upload Files</h2>
                <p className="text-sm text-gray-500 mt-1">Drag and drop files or click to browse</p>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Upload Area */}
            <div className="p-6">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200
                  ${dragOver 
                    ? 'border-emerald-400 bg-emerald-50' 
                    : 'border-gray-300 hover:border-gray-400'
                  }
                `}
              >
                <div className="space-y-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                    dragOver ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}>
                    <Upload className={dragOver ? 'text-emerald-600' : 'text-gray-600'} size={24} />
                  </div>
                  
                  <div>
                    <p className="text-lg font-medium text-gray-900 mb-2">
                      {dragOver ? 'Drop files here' : 'Choose files or drag and drop'}
                    </p>
                    <p className="text-sm text-gray-500">
                      Maximum file size: 50MB
                    </p>
                  </div>

                  <input
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    ref={inputRef}
                  />
                  <label htmlFor="file-upload">
                    <Button
                      type="button"
                      variant="outline"
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault()
                        inputRef.current?.click()
                      }}
                    >
                      Browse Files
                    </Button>
                  </label>
                </div>
              </div>

              {/* Upload List */}
              {uploads.length > 0 && (
                <div className="mt-6 space-y-3 max-h-60 overflow-y-auto">
                  <h3 className="font-medium text-gray-900">Uploading Files</h3>
                  {uploads.map((upload, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-shrink-0">
                        {upload.status === 'success' ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : upload.status === 'error' ? (
                          <AlertCircle className="text-red-600" size={20} />
                        ) : (
                          <File className="text-gray-400" size={20} />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {upload.file.name}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatFileSize(upload.file.size)}
                          </span>
                        </div>
                        
                        {upload.status === 'uploading' && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className="bg-emerald-600 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${upload.progress}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                        )}
                        
                        {upload.status === 'error' && (
                          <p className="text-xs text-red-600">{upload.error}</p>
                        )}
                        
                        {upload.status === 'success' && (
                          <p className="text-xs text-green-600">Upload complete</p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <Button variant="outline" onClick={handleClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
