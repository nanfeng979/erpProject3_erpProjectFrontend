import { defineStore } from 'pinia'
import { ref } from 'vue'

export type UserRole = 'admin' | 'manager' | 'employee'

export interface UserInfo {
  username: string
  role: UserRole
  avatar?: string
}

export const useUserStore = defineStore('user', () => {
  // Mock current user as Admin for now to enable full features
  const userInfo = ref<UserInfo>({
    username: 'Admin',
    role: 'admin', // defaulted to admin for MVP
  })

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
  }

  function logout() {
    // clear token logic
  }

  return { userInfo, setUserInfo, logout }
})
