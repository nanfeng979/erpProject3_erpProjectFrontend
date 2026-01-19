<template>
  <div class="main-sidebar">
    <div class="logo-container" @click="goHome">
      <!-- Logic to add logo later -->
      <span>LOGO</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'dashboard' }"
      @click="handleSysClick('dashboard')"
    >
      <el-icon><HomeFilled /></el-icon>
      <span>首页</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'goods' }"
      @click="handleSysClick('goods')"
    >
      <el-icon><Goods /></el-icon>
      <span>商品</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'cashier' }"
      @click="handleSysClick('cashier')"
    >
      <el-icon><Money /></el-icon>
      <span>收银</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/store/app'
import { useRouter } from 'vue-router'

const appStore = useAppStore()
const router = useRouter()

function handleSysClick(sys: string) {
  appStore.setActiveSystem(sys)
}

function goHome() {
  appStore.setActiveSystem('dashboard')
  router.push('/dashboard')
}
</script>

<style lang="scss" scoped>
@import "@/styles/variables.scss";

.main-sidebar {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 10px;
  color: $menu-text;

  .logo-container {
    height: 50px;
    line-height: 50px;
    font-weight: bold;
    font-size: 16px;
    color: #fff;
    cursor: pointer;
    margin-bottom: 20px;
  }

  .sys-item {
    width: 100%;
    height: 60px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    transition: background .3s;
    font-size: 12px;
    gap: 5px;

    .el-icon {
      font-size: 24px;
    }

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
    &.active {
      background-color: $menu-active-text;
      color: #fff;
    }
  }
}
</style>
