import { api } from './client'

export const register = (body: { email: string; password: string; name?: string }) => api.post('/register', body)
export const login = async (body: { email: string; password: string }) => {
  const { data } = await api.post('/login', body)
  if (data?.token) localStorage.setItem('token', data.token)
  return data
}

export const getFiles = async () => (await api.get('/files')).data
export const searchFiles = async (params: Record<string, any>) => (await api.get('/search', { params })).data
export const uploadFile = async (file: File) => {
  const fd = new FormData()
  fd.append('file', file)
  return (await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data
}
export const toggleShare = async (id: string, is_public: boolean) => (await api.put(`/files/${id}/share`, { is_public })).data
export const deleteFile = async (id: string) => (await api.delete(`/files/${id}`)).data
export const stats = async () => (await api.get('/stats')).data
export const listFolders = async () => (await api.get('/folders')).data
export const createFolder = async (name: string) => (await api.post('/folders', { name })).data
export const sharedWithMe = async () => (await api.get('/shared-with-me')).data
export const downloadUrl = (id: string) => `${api.defaults.baseURL}/files/${id}/download`


