<template>
  <div class="main-sidebar">
    <div class="logo-container" @click="goHome">
      <!-- Logic to add logo later -->
      <span>LOGO</span>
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
      :class="{ active: appStore.activeSystem === 'account' }"
      @click="handleSysClick('account')"
    >
      <el-icon><UserFilled /></el-icon>
      <span>账户</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'customer' }"
      @click="handleSysClick('customer')"
    >
      <el-icon><Avatar /></el-icon>
      <span>客户</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'cashier' }"
      @click="handleSysClick('cashier')"
    >
      <el-icon><Monitor /></el-icon>
      <span>收银</span>
    </div>
    <div 
      class="sys-item" 
      :class="{ active: appStore.activeSystem === 'order' }"
      @click="handleSysClick('order')"
    >
      <el-icon><Tickets /></el-icon>
      <span>订单</span>
    </div>
    <div class="toggle-sub" @click="toggleSub" :title="appStore.showSubSidebar ? '收起子侧栏' : '展开子侧栏'">
      <el-icon class="toggle-icon" :class="{ rotated: !appStore.showSubSidebar }">
        <ArrowLeft />
      </el-icon>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore, type SystemKey } from '@/store/app'
import { useRouter } from 'vue-router'
import { ArrowLeft, Goods, UserFilled, Avatar, Monitor, Tickets } from '@element-plus/icons-vue'

const appStore = useAppStore()
const router = useRouter()

function handleSysClick(sys: SystemKey) {
  appStore.setActiveSystem(sys)
}

function goHome() {
  appStore.setActiveSystem('home')
  router.push('/')
}

function toggleSub() {
  appStore.toggleSubSidebar()
}
</script>

<style lang="scss" scoped>
@use "@/styles/variables.scss" as *;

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

  .toggle-sub {
    margin-top: auto;
    width: 100%;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    color: #fff;
    user-select: none;
    transition: background .2s;
  }

  .toggle-sub:hover {
    background-color: rgba(255,255,255,0.06);
  }
  .toggle-icon {
    font-size: 18px;
    transition: transform .22s cubic-bezier(.4,0,.2,1);
    display: inline-flex;
    transform-origin: center;
  }
  .toggle-icon.rotated {
    transform: rotate(180deg);
  }
}
</style>
