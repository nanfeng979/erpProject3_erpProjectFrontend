import axios from 'axios'
import { useUserStore } from '@/store/user'
import { warn } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const service = axios.create({
  baseURL: 'http://127.0.0.1:8000/v1',
  timeout: 10000 
})

// Request interceptor
service.interceptors.request.use(
  config => {
    const userStore = useUserStore()
    if (userStore.token) {
      // 商业规范：使用 Bearer Token
      config.headers['Authorization'] = `Bearer ${userStore.token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor
service.interceptors.response.use(
  response => {
    // 如果响应类型是 blob/arraybuffer，直接返回 response（包含 headers，以便获取文件名等）或 response.data
    // 这里为了简便，如果需要文件名可能需要返回 response，但现有逻辑是返回 res
    // 我们约定：如果是 blob，直接返回 data
    if (response.config.responseType === 'blob' || response.config.responseType === 'arraybuffer') {
      return response
    }

    const res = response.data
    // 兼容 200 或 20000 成功码
    if (res.code !== 200 && res.code !== 20000) {
      return Promise.reject(new Error(res.message || '系统异常'))
    } else if (res.code == 401) {
      const userStore = useUserStore()
      userStore.logout()
      const router = useRouter()
      router.push('/login')
      return Promise.reject(new Error('请重新登录'))
    } else {
      return res
    }
  },
  error => {
    // 处理 401 等常见错误
    if (error.status === 401) {
      ElMessage.error('登录已过期，请重新登录')
      const userStore = useUserStore()
      userStore.logout()

    }
    return Promise.reject(error)
  }
)

export default service
