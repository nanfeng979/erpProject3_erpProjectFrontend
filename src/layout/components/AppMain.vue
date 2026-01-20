<template>
  <div class="app-main-wrapper">
    <section class="app-main">
      <router-view v-slot="{ Component, route }">
        <transition name="fade-transform" mode="out-in">
          <keep-alive :include="tagsViewStore.cachedViews">
            <component :is="Component" :key="route.path" />
          </keep-alive>
        </transition>
      </router-view>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useTagsViewStore } from '@/store/tagsView'
const tagsViewStore = useTagsViewStore()
</script>

<style scoped>
.app-main-wrapper {
  background: #eeeeee;
  padding-left: 6px; /* 左侧灰色外边距 */
  padding-top: 6px; /* 顶部灰色外边距 */
  box-sizing: border-box;
  min-height: 100vh;
}

.app-main {
  position: relative;
  overflow: auto;
  padding: 20px;
  background: #fff;
  box-sizing: border-box;
}
</style>
