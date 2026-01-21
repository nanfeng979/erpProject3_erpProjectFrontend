import request from '@/utils/request'

export interface CustomerItem {
  id?: number
  name: string
  phone?: string
  address?: string
  remark?: string
  creator?: string
  createTime?: string
  extraFields?: Record<string, any>
}

/**
 * 获取客户列表
 */
export function getCustomerList(params?: any) {
  return request({
    url: '/customer/list',
    method: 'get',
    params
  })
}

/**
 * 获取客户详情
 */
export function getCustomerDetail(id: number) {
  return request({
    url: `/customer/${id}`,
    method: 'get'
  })
}

/**
 * 创建客户
 */
export function createCustomer(data: CustomerItem) {
  return request({
    url: '/customer',
    method: 'post',
    data
  })
}

/**
 * 更新客户信息
 */
export function updateCustomer(id: number, data: Partial<CustomerItem>) {
  return request({
    url: `/customer/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除客户
 */
export function deleteCustomer(id: number) {
  return request({
    url: `/customer/${id}`,
    method: 'delete'
  })
}
