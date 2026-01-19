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
