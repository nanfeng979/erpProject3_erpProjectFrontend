import request from '@/utils/request'
import { type UserRole } from '@/store/user'

export interface AccountBase {
  username: string
  role: UserRole
}

export interface CreateAccountRequest extends AccountBase {
  password: string
}

export interface AccountVO extends AccountBase {
  id: number
  createTime: string
}

/**
 * Get current user profile
 */
export function getUserProfile() {
  return request<any, { data: AccountVO }>({
    url: '/account/profile',
    method: 'get'
  })
}

/**
 * Get child accounts list
 */
export function getChildAccounts(params?: any) {
  return request<any, { data: AccountVO[] }>({
    url: '/account/children',
    method: 'get',
    params
  })
}

/**
 * Create a new child account
 *
 * 请求字段约束：
 * - username: string (2~30字符，后端校验)
 * - password: string (需要后端加密存储)
 * - role: 'manager' | 'employee'
 *
 * 权限规则：
 * - Admin 可创建 Manager 与 Employee
 * - Manager 只能创建 Employee
 * - 最高权限账户由后端硬编码创建，不在此接口覆盖
 */
export function createChildAccount(data: CreateAccountRequest) {
  return request<any, null>({
    url: '/account/children',
    method: 'post',
    data
  })
}

export interface LoginLogVO {
  id: number
  loginTime: string
  ip: string
  userAgent: string
}

/**
 * Get login logs for current user
 */
export function getLoginLogs() {
  return request<any, { data: LoginLogVO[] }>({
    url: '/account/login-logs',
    method: 'get'
  })
}
