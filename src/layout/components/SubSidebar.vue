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
      <div v-if="appStore.activeSystem === 'goods'">
        <el-sub-menu index="goods-group-1">
          <template #title>
            <el-icon><Folder /></el-icon>
            <span>商品组</span>
          </template>
          <el-menu-item index="/goods/tea">
            <el-icon><CoffeeCup /></el-icon>
            <span>茶</span>
          </el-menu-item>
        </el-sub-menu>
      </div>
      
      <div v-if="appStore.activeSystem === 'cashier'">
         <el-menu-item index="/cashier/pos">
            <el-icon><Money /></el-icon>
            <span>前台收银</span>
         </el-menu-item>
      </div>

    </el-menu>
    <div v-else class="empty-sub">
       <!-- Dashboard might not need sub menu -->
    </div>
  </div>
</template>

<script setup lang="ts">
// We rely on route path for activation
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/app'

const route = useRoute()
const appStore = useAppStore()

const activeMenu = computed(() => {
  return route.path
})
</script>

<style lang="scss" scoped>
.sub-sidebar {
  height: 100%;
  overflow-y: auto;
  
  .el-menu-vertical {
    border-right: none;
  }
}
.empty-sub {
  color: #fff;
  padding: 20px;
  font-size: 14px;
}
</style>
