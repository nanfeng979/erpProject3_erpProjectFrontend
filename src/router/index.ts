import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled', affix: true }
      }
    ]
  },
  // Placeholder for Goods System
  {
    path: '/goods',
    component: Layout,
    meta: { title: '商品系统', icon: 'Goods' },
    children: [
      {
        path: 'tea',
        name: 'Tea',
        component: () => import('@/views/goods/tea/index.vue'),
        meta: { title: '商品茶' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
