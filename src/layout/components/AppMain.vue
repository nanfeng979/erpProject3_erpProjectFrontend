<template>
  <div class="app-main-wrapper">
    <el-scrollbar class="app-scrollbar">
      <div class="app-main">
        <router-view v-slot="{ Component, route }">
          <transition name="fade-transform" mode="out-in">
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

const tagsViewStore = useTagsViewStore()
</script>

<style scoped>
.app-main-wrapper {
  background: #f5f7fa;
  padding: 12px;
  box-sizing: border-box;
  height: calc(100vh - 84px);
}

.app-scrollbar {
  height: 100%;
}

.app-main {
  min-height: 100%;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 24px rgba(31, 45, 61, 0.08);
  box-sizing: border-box;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all .16s ease-out;
}

.fade-transform-enter-from,
.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
