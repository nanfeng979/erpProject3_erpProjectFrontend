<template>
  <div class="app-main-wrapper" @click="handleAppClick">
    <el-scrollbar class="app-scrollbar" wrap-class="app-scrollbar-wrap">
      <div class="app-main-container">
        <router-view v-slot="{ Component, route }">
          <transition name="fade-slide" mode="out-in">
            <keep-alive :include="tagsViewStore.cachedViews">
              <component :is="Component" :key="route.fullPath" />
            </keep-alive>
          </transition>
        </router-view>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { useTagsViewStore } from '@/store/tagsView'
import { useRoute } from 'vue-router'

defineOptions({ name: 'AppMain' })
const tagsViewStore = useTagsViewStore()
const route = useRoute()

function handleAppClick() {
  tagsViewStore.updateToVisitedView(route)
}
</script>

<style lang="scss" scoped>
.app-main-wrapper {
  /* 84px = Navbar (50px) + TagsView (34px) */
  height: calc(100vh - 84px);
  width: 100%;
  position: relative;
  overflow: hidden;
  background-color: #f0f2f5;
}

.app-scrollbar {
  height: 100%;
  
  :deep(.app-scrollbar-wrap) {
    overflow-x: hidden;
  }
}

.app-main-container {
  padding: 20px;
  min-height: calc(100vh - 84px);
  box-sizing: border-box;
}

/* 专业的消隐滑动动画 */
.fade-slide-leave-active,
.fade-slide-enter-active {
  transition: all 0.3s cubic-bezier(0.55, 0, 0.1, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
