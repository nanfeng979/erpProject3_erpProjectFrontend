import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/utils/request'

export type UserRole = 'admin' | 'manager' | 'employee'

export interface UserInfo {
  username: string
  role: UserRole
  avatar?: string
}

// 修复 localStorage 为空或 'undefined' 时 JSON.parse 报错
function safeParseUserInfo(raw: string | null): UserInfo | null {
  if (!raw || raw === 'undefined') return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const userInfo = ref<UserInfo | null>(safeParseUserInfo(localStorage.getItem('userInfo')))

  async function login(username: string, password: string) {
    // 实际生产环境下通过 API 获取 Token
    const res = await request<any, { data: { token: string, user: UserInfo } }>({
      url: '/account/login',
      method: 'post',
      data: { username, password }
    })
    
    token.value = res.data.token
    userInfo.value = res.data.user
    
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('userInfo', JSON.stringify(res.data.user))
  }

  function logout() {
    token.value = null
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return { token, userInfo, login, logout }
})
