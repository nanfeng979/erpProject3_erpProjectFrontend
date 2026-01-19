<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition name="fade-transform" mode="out-in">
        <keep-alive :include="tagsViewStore.cachedViews">
          <component :is="Component" :key="route.path" />
        </keep-alive>
      </transition>
    </router-view>
  </section>
</template>

<script setup lang="ts">
import { useTagsViewStore } from '@/store/tagsView'
const tagsViewStore = useTagsViewStore()
</script>

<style scoped>
.app-main {
  /* header + tags-view = 50 + 34 = 84 */
  height: calc(100vh - 84px);
  width: 100%;
  position: relative;
  overflow: auto;
  padding: 20px;
}
</style>
