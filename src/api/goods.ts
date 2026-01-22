import request from '@/utils/request'

export interface TeaItem {
  id: number
  name: string
  price: number
  stock: number
}

export interface GoodsItem {
  id?: number
  name: string
  categoryId: number
  purchasePrice?: number // 可选，未填建议传-1
  price?: number // 可选，未填建议传-1
  stock?: number // 可选，未填建议传-1
  barcode?: string // 可选
  remark?: string
  creator?: string // 创建者用户名
  creatorRole?: string // 创建者角色
  [key: string]: any
}

export interface ApiResponse<T = any> {
  code: number
  data: T
  message?: string
  total?: number
  [key: string]: any
}

export function getTeaList(params?: any) {
  return request<any, ApiResponse<TeaItem[]>>({
   url: '/goods/tea',
    method: 'get',
    params
  })
}

export function getGoodsList(params?: any) {
  return request<any, ApiResponse<GoodsItem[]>>({
    url: '/goods',
    method: 'get',
    params
  })
}

export function getGoodsDetail(id: number | string) {
  return request<any, ApiResponse<GoodsItem>>({
    url: `/goods/${id}`,
    method: 'get'
  })
}

export function createGoods(data: GoodsItem) {
  return request<any, ApiResponse>({
    url: '/goods',
    method: 'post',
    data
  })
}

export function updateGoods(id: number, data: GoodsItem) {
  return request<any, ApiResponse>({
    url: `/goods/${id}`,
    method: 'put',
    data
  })
}

export function deleteGoods(id: number) {
  return request<any, ApiResponse>({
    url: `/goods/${id}`,
    method: 'delete'
  })
}

export function createTea(data: Omit<TeaItem, 'id'>) {
  return request<any, ApiResponse>({
    url: '/goods/tea',
    method: 'post',
    data
  })
}

export function getCategoryTree() {
  return request<any, ApiResponse<any[]>>({
    url: '/goods/category/tree',
    method: 'get'
  })
}

export function addCategory(data: { name: string; parentId?: number }) {
  return request<any, ApiResponse>({
    url: '/goods/category',
    method: 'post',
    data
  })
}

export function updateCategory(id: number, data: { name: string; parentId?: number }) {
  return request<any, ApiResponse>({
    url: `/goods/category/${id}`,
    method: 'put',
    data
  })
}

export function deleteCategory(id: number) {
  return request<any, ApiResponse>({
    url: `/goods/category/${id}`,
    method: 'delete'
  })
}

/**
 * 根据条形码增加库存（+1）
 * @param barcode 条形码
 */
export function incrementStockByBarcode(barcode: string) {
  return request<any, ApiResponse<GoodsItem>>({
    url: `/goods/barcode/${barcode}/stock-increment`,
    method: 'patch'
  })
}
