<template>
  <div class="navbar">
    <div class="left-panel">
      <span class="store-name">我的店铺 (旗舰店)</span>
    </div>

    <div class="right-panel">
      <el-button class="fullscreen-btn" type="text" @click="toggleFullscreen">
        <el-icon v-if="!isFullscreen"><FullScreen /></el-icon>
        <el-icon v-else><Close /></el-icon>
        <span class="fullscreen-label">{{ isFullscreen ? '退出全屏模式' : '全屏模式' }}</span>
      </el-button>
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
import { CaretBottom, FullScreen, Close } from '@element-plus/icons-vue'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'
import { ref, onMounted, onBeforeUnmount } from 'vue'

const isFullscreen = ref(false)

function checkFullscreen() {
  isFullscreen.value = !!(
    document.fullscreenElement ||
    // @ts-ignore
    document.webkitFullscreenElement ||
    // @ts-ignore
    document.mozFullScreenElement ||
    // @ts-ignore
    document.msFullscreenElement
  )
}

function requestFullscreen() {
  const el = document.documentElement
  if (el.requestFullscreen) {
    el.requestFullscreen()
  } else if ((el as any).webkitRequestFullscreen) {
    (el as any).webkitRequestFullscreen()
  } else if ((el as any).mozRequestFullScreen) {
    (el as any).mozRequestFullScreen()
  } else if ((el as any).msRequestFullscreen) {
    (el as any).msRequestFullscreen()
  }
}

function exitFullscreen() {
  if (document.exitFullscreen) {
    document.exitFullscreen()
  } else if ((document as any).webkitExitFullscreen) {
    (document as any).webkitExitFullscreen()
  } else if ((document as any).mozCancelFullScreen) {
    (document as any).mozCancelFullScreen()
  } else if ((document as any).msExitFullscreen) {
    (document as any).msExitFullscreen()
  }
}

function toggleFullscreen() {
  if (isFullscreen.value) {
    exitFullscreen()
  } else {
    requestFullscreen()
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', checkFullscreen)
  document.addEventListener('webkitfullscreenchange', checkFullscreen)
  document.addEventListener('mozfullscreenchange', checkFullscreen)
  document.addEventListener('MSFullscreenChange', checkFullscreen)
  checkFullscreen()
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', checkFullscreen)
  document.removeEventListener('webkitfullscreenchange', checkFullscreen)
  document.removeEventListener('mozfullscreenchange', checkFullscreen)
  document.removeEventListener('MSFullscreenChange', checkFullscreen)
})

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
    gap: 16px;
    .fullscreen-btn {
      margin-right: 8px;
      font-size: 20px;
      color: #606266;
      display: flex;
      align-items: center;
      gap: 4px;
      &:hover {
        color: #409EFF;
      }
      .fullscreen-label {
        font-size: 14px;
        margin-left: 2px;
        user-select: none;
      }
    }
    .avatar-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
    }
  }
}
</style>
