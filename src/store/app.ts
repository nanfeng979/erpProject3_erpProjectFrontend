import { defineStore } from 'pinia'
import { ref } from 'vue'

export type SystemKey = 'home' | 'goods' | 'account' | 'customer' | 'cashier' | 'order'

export const useAppStore = defineStore('app', () => {
  const activeSystem = ref<SystemKey>('home')
  const sidebarOpened = ref(true)
  const showSubSidebar = ref<boolean>(true)

  function setActiveSystem(system: SystemKey) {
    activeSystem.value = system
  }

  function toggleSidebar() {
    sidebarOpened.value = !sidebarOpened.value
  }

  function toggleSubSidebar() {
    showSubSidebar.value = !showSubSidebar.value
  }

  return { activeSystem, sidebarOpened, showSubSidebar, setActiveSystem, toggleSidebar, toggleSubSidebar }
})
