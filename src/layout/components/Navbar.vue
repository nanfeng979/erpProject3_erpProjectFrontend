<template>
  <div class="navbar">
    <div class="left-panel">
      <span class="store-name">我的店铺 (旗舰店)</span>
    </div>

    <div class="right-panel">
      <div class="user-container">
        <el-dropdown trigger="click">
          <div class="avatar-wrapper">
             <el-avatar :size="30" icon="UserFilled" />
             <span class="username">{{ userStore.userInfo?.username || '用户' }}</span>
             <el-icon><CaretBottom /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleGoProfile">个人中心</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { CaretBottom } from '@element-plus/icons-vue'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'

const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

function handleGoProfile() {
  appStore.setActiveSystem('account')
  if (!appStore.showSubSidebar) {
    appStore.toggleSubSidebar()
  }
  router.push('/account/profile')
}

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<style lang="scss" scoped>
@use "@/styles/variables.scss" as *;

.navbar {
  height: $header-height;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;

  .store-name {
    font-size: 16px;
    font-weight: 600;
  }

  .right-panel {
    display: flex;
    align-items: center;
    
    .avatar-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
    }
  }
}
</style>
