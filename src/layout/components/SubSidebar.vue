<template>
  <div class="sub-sidebar">
    <el-menu
      v-if="appStore.activeSystem !== 'home'"
      :default-active="activeMenu"
      background-color="#1f2d3d"
      text-color="#bfcbd9"
      active-text-color="#409eff"
      :router="true"
      class="el-menu-vertical"
    >
      <template v-for="(group, groupIndex) in currentSidebarGroups" :key="group.title || `group-${groupIndex}`">
        <div class="menu-group-title" v-if="group.title">
          <span>{{ group.title }}</span>
        </div>
        <el-menu-item
          v-for="item in group.items"
          :key="item.path"
          :index="item.path"
          :class="group.title ? 'menu-item-indent' : ''"
          @dblclick="handleMenuItemDblClick(item)"
        >
          <span>{{ item.label }}</span>
        </el-menu-item>
      </template>

    </el-menu>
    <div v-else class="empty-sub">
       <!-- Dashboard might not need sub menu -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store/app'
import { useTagsViewStore } from '@/store/tagsView'

interface SidebarItem {
  label: string
  path: string
}

interface SidebarGroup {
  title: string
  items: SidebarItem[]
}

interface SidebarConfigEntry {
  system: string
  groups: SidebarGroup[]
}

const sidebarConfig: SidebarConfigEntry[] = [
  {
    system: 'goods',
    groups: [
      {
        title: '商品管理',
        items: [
          { label: '商品列表', path: '/goods/list' },
          { label: '新增商品', path: '/goods/create' },
          { label: '扫码增库', path: '/goods/barcode-stock' },
          { label: '商品类别', path: '/goods/category' }
        ]
      }
    ]
  },
  {
    system: 'account',
    groups: [
      {
        title: '账户管理',
        items: [
          { label: '个人中心', path: '/account/profile' },
          { label: '创建子账户', path: '/account/create' },
          { label: '子账户列表', path: '/account/list' }
        ]
      }
    ]
  },
  {
    system: 'customer',
    groups: [
      {
        title: '客户管理',
        items: [
          { label: '客户列表', path: '/customer/list' },
          { label: '新增客户', path: '/customer/create' }
        ]
      }
    ]
  },
  {
    system: 'cashier',
    groups: [
      {
        title: '收银台',
        items: [
          { label: '开始收银', path: '/cashier/index' }
        ]
      }
    ]
  },
  {
    system: 'order',
    groups: [
      {
        title: '订单管理',
        items: [
          { label: '正常订单', path: '/order/list' },
          { label: '废弃订单', path: '/order/trash' },
          { label: '订单导出', path: '/order/export' }
        ]
      }
    ]
  }
]

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const tagsViewStore = useTagsViewStore()

const activeMenu = computed(() => route.path)
const currentSidebarGroups = computed<SidebarGroup[]>(() => {
  return sidebarConfig.find(cfg => cfg.system === appStore.activeSystem)?.groups || []
})

function handleMenuItemDblClick(item: SidebarItem) {
  // 1. 跳转到该路由
  if (route.path !== item.path) {
    router.push(item.path)
  }
  // 2. 设为正式标签
  tagsViewStore.updateToVisitedView({ path: item.path })
}
</script>

<style lang="scss" scoped>
.sub-sidebar {
  height: 100%;
  overflow-y: auto;
  
  .el-menu-vertical {
    border-right: none;
  }
  .menu-group-title {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #bfcbd9;
    font-size: 15px;
    font-weight: 600;
    padding: 18px 18px 6px 18px;
    user-select: none;
    cursor: default;
  }
  .menu-item-indent {
    padding-left: 40px !important;
  }
}
.empty-sub {
  color: #fff;
  padding: 20px;
  font-size: 14px;
}
</style>
