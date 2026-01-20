<template>
  <div class="sub-sidebar">
    <el-menu
      v-if="appStore.activeSystem !== 'dashboard'"
      :default-active="activeMenu"
      background-color="#1f2d3d"
      text-color="#bfcbd9"
      active-text-color="#409eff"
      :router="true"
      class="el-menu-vertical"
    >
      <template v-for="group in currentSidebarGroups" :key="group.title">
        <div class="menu-group-title" v-if="group.title">
          <span>{{ group.title }}</span>
        </div>
        <el-menu-item
          v-for="item in group.items"
          :key="item.path"
          :index="item.path"
          :class="group.title ? 'menu-item-indent' : ''"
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
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/app'

const sidebarConfig = [
  {
    system: 'goods',
    groups: [
      {
        title: '商品',
        items: [
          { label: '茶', path: '/goods/tea' }
        ]
      }
    ]
  },
  {
    system: 'cashier',
    groups: [
      {
        title: '',
        items: [
          { label: '前台收银', path: '/cashier/pos' }
        ]
      }
    ]
  }
]

const route = useRoute()
const appStore = useAppStore()

const activeMenu = computed(() => route.path)
const currentSidebarGroups = computed(() => {
  return sidebarConfig.find(cfg => cfg.system === appStore.activeSystem)?.groups || []
})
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
