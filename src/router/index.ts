import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'
import Layout from '@/layout/index.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '商业登录' }
  },
  {
    path: '/',
    redirect: '/launcher'
  },
  {
    path: '/launcher',
    name: 'Launcher',
    component: () => import('@/views/Launcher.vue'),
    meta: { title: '启动器' }
  },
  {
    path: '/dashboard',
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
        path: 'list',
        name: 'GoodsList',
        component: () => import('@/views/goods/list.vue'),
        meta: { title: '商品列表' }
      },
      {
        path: 'create',
        name: 'GoodsCreate',
        component: () => import('@/views/goods/create.vue'),
        meta: { title: '新增商品' }
      },
      {
        path: 'barcode-stock',
        name: 'GoodsBarcodeStock',
        component: () => import('@/views/goods/barcode-stock.vue'),
        meta: { title: '扫码增库' }
      },
      {
        path: 'edit/:id',
        name: 'GoodsEdit',
        component: () => import('@/views/goods/create.vue'),
        meta: { title: '编辑商品', noTag: true }
      },
      {
        path: 'category',
        name: 'GoodsCategory',
        component: () => import('@/views/goods/category.vue'),
        meta: { title: '商品类别' }
      }
    ]
  },
  {
    path: '/account',
    component: Layout,
    meta: { title: '账户系统', icon: 'Coin' },
    children: [
      {
        path: 'profile',
        name: 'AccountProfile',
        component: () => import('@/views/account/profile/index.vue'),
        meta: { title: '个人中心', roles: ['admin', 'manager', 'employee'] }
      },
      {
        path: 'create',
        name: 'AccountCreate',
        component: () => import('@/views/account/children/create.vue'),
        meta: { title: '创建子账户', roles: ['admin', 'manager'] }
      },
      {
        path: 'list',
        name: 'AccountList',
        component: () => import('@/views/account/children/list.vue'),
        meta: { title: '子账户列表', roles: ['admin', 'manager'] }
      }
    ]
  },
  {
    path: '/customer',
    component: Layout,
    meta: { title: '客户系统', icon: 'Avatar' },
    children: [
      {
        path: 'list',
        name: 'CustomerList',
        component: () => import('@/views/customer/list.vue'),
        meta: { title: '客户列表' }
      },
      {
        path: 'create',
        name: 'CustomerCreate',
        component: () => import('@/views/customer/create.vue'),
        meta: { title: '新增客户' }
      },
      {
        path: 'edit/:id',
        name: 'CustomerEdit',
        component: () => import('@/views/customer/create.vue'), // 复用create.vue
        meta: { title: '编辑客户', noTag: true }
      }
    ]
  },
  {
    path: '/cashier',
    component: Layout,
    meta: { title: '收银系统', icon: 'Monitor' },
    children: [
      {
        path: 'index',
        name: 'CashierIndex',
        component: () => import('@/views/cashier/index.vue'),
        meta: { title: '收银台' }
      }
    ]
  },
  {
    path: '/order',
    component: Layout,
    meta: { title: '订单系统', icon: 'Tickets' },
    children: [
      {
        path: 'list',
        name: 'OrderList',
        component: () => import('@/views/order/list.vue'),
        meta: { title: '订单列表', isTrash: false }
      },
      {
        path: 'trash',
        name: 'OrderTrash',
        component: () => import('@/views/order/list.vue'),
        meta: { title: '废弃订单', isTrash: true }
      },
      {
        path: 'export',
        name: 'OrderExport',
        component: () => import('@/views/order/export.vue'),
        meta: { title: '订单导出' }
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

// 商业级路由守卫
// @ts-ignore
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const publicPages = ['/login']
  const authRequired = !publicPages.includes(to.path)

  // 未登录拦截
  if (authRequired && !userStore.token) {
    return next('/login')
  }

  // 已登录禁止回流登录页
  if (to.path === '/login' && userStore.token) {
    return next('/')
  }

  next()
})

export default router
