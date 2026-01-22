<template>
  <div class="app-wrapper">
    <!-- Main Sidebar (Leftmost) -->
    <main-sidebar class="main-sidebar-container" />

    <!-- Sub Sidebar (Middle) -->
    <transition name="sub-slide">
      <sub-sidebar v-if="appStore.showSubSidebar" class="sub-sidebar-container" />
    </transition>

    <!-- Main Content (Right) -->
    <div class="main-container">
      <div class="header-container">
        <navbar />
        <tags-view />
      </div>
      <app-main />
    </div>
  </div>
</template>

<script setup lang="ts">
import MainSidebar from './components/MainSidebar.vue'
import SubSidebar from './components/SubSidebar.vue'
import Navbar from './components/Navbar.vue'
import TagsView from './components/TagsView.vue'
import AppMain from './components/AppMain.vue'
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/app'

const route = useRoute()
const appStore = useAppStore()

watchEffect(() => {
  const path = route.path
  if (path.startsWith('/goods')) {
    appStore.setActiveSystem('goods')
  } else if (path.startsWith('/account')) {
    appStore.setActiveSystem('account')
  } else if (path.startsWith('/customer')) {
    appStore.setActiveSystem('customer')
  } else if (path.startsWith('/cashier')) {
    appStore.setActiveSystem('cashier')
  } else if (path.startsWith('/order')) {
    appStore.setActiveSystem('order')
  } else {
    appStore.setActiveSystem('home')
  }
})
</script>

<style lang="scss" scoped>
@use "@/styles/variables.scss" as *;

.app-wrapper {
  display: flex;
  height: 100vh;
  width: 100%;
}

.main-sidebar-container {
  width: $main-sidebar-width;
  height: 100%;
  background-color: $sidebar-bg;
  flex-shrink: 0;
  z-index: 1001;
}

.sub-sidebar-container {
  width: $sub-sidebar-width;
  height: 100%;
  background-color: $sub-sidebar-bg;
  flex-shrink: 0;
  border-right: 1px solid #dcdfe6;
}

/* transition for sub sidebar show/hide */
.sub-slide-enter-active,
.sub-slide-leave-active {
  transition: max-width .28s cubic-bezier(.4,0,.2,1), opacity .2s ease;
  overflow: hidden;
}
.sub-slide-enter-from,
.sub-slide-leave-to {
  max-width: 0;
  opacity: 0;
}
.sub-slide-enter-to,
.sub-slide-leave-from {
  max-width: $sub-sidebar-width;
  opacity: 1;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background-color: $bg-color;
}

.header-container {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}
</style>
