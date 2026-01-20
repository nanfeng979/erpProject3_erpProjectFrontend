import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    component: Layout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/layout/pages/HomeLanding.vue'),
        meta: { title: '首页', icon: 'HomeFilled', affix: true }
      }
    ]
  },
  {
    path: '/goods',
    component: Layout,
    meta: { title: '商品系统', icon: 'Goods' },
    children: [
      {
        path: 'tea',
        name: 'GoodsTea',
        component: () => import('@/views/goods/tea/index.vue'),
        meta: { title: '商品茶' }
      }
    ]
  },
  {
    path: '/account',
    component: Layout,
    meta: { title: '账户系统', icon: 'Coin' },
    children: [
      {
        path: 'account/profile',
        name: 'AccountProfile',
        component: () => import('@/views/account/profile/index.vue'),
        meta: { title: '个人中心', roles: ['admin', 'manager', 'employee'] }
      },
      {
        path: 'account/create',
        name: 'AccountCreate',
        component: () => import('@/views/account/children/create.vue'),
        meta: { title: '创建子账户', roles: ['admin', 'manager'] }
      },
      {
        path: 'account/list',
        name: 'AccountList',
        component: () => import('@/views/account/children/list.vue'),
        meta: { title: '子账户列表', roles: ['admin', 'manager'] }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
