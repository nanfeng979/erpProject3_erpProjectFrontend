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
