import request from '@/utils/request'

export interface OrderItem {
  goodsId: number
  name: string
  price: number
  quantity: number
}

export interface CreateOrderData {
  items: OrderItem[]
  totalAmount: number
  payMethod: 'wechat' | 'alipay' | 'cash' | 'other'
  customerId?: number
  remark?: string
}

export function createOrder(data: CreateOrderData) {
  return request({
    url: '/order',
    method: 'post',
    data
  })
}

export function getOrderList(params?: any) {
  return request({
    url: '/order/list',
    method: 'get',
    params
  })
}

export function getOrderDetail(id: number | string) {
  return request({
    url: `/order/${id}`,
    method: 'get'
  })
}

export function voidOrder(id: number | string) {
  return request({
    url: `/order/${id}/void`,
    method: 'post'
  })
}

export function exportOrder(params?: any) {
  return request({
    url: '/order/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
