import axios from 'axios'
import { useSessionStore } from '../store/sessionStore'

const apiClient = axios.create({
  baseURL: '/api',
})

// Add Basic Auth + idempotency key interceptor
apiClient.interceptors.request.use((config) => {
  const nickname = useSessionStore.getState().nickname
  if (nickname) {
    const encoded = btoa(`${nickname}:`)
    config.headers['Authorization'] = `Basic ${encoded}`
  }
  return config
})

export default apiClient
