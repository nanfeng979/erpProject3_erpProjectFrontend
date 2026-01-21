import request from '@/utils/request'

export interface TeaItem {
  id: number
  name: string
  price: number
  stock: number
}

export function getTeaList(params?: any) {
  return request({
    url: '/goods/tea',
    method: 'get',
    params
  })
}

export function createTea(data: Omit<TeaItem, 'id'>) {
  return request({
    url: '/goods/tea',
    method: 'post',
    data
  })
}

export function getCategoryTree() {
  return request<any, { data: any[] }>({
    url: '/goods/category/tree',
    method: 'get'
  })
}

export function addCategory(data: { name: string; parentId?: number }) {
  return request<any, { data: any }>({
    url: '/goods/category',
    method: 'post',
    data
  })
}

export function updateCategory(id: number, data: { name: string; parentId?: number }) {
  return request<any, { data: any }>({
    url: `/goods/category/${id}`,
    method: 'put',
    data
  })
}

export function deleteCategory(id: number) {
  return request<any, { message: string }>({
    url: `/goods/category/${id}`,
    method: 'delete'
  })
}
