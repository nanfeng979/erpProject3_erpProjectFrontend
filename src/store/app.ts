import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const activeSystem = ref<string>('dashboard') // dashboard, goods, cashier
  const sidebarOpened = ref(true)

  function setActiveSystem(system: string) {
    activeSystem.value = system
  }

  function toggleSidebar() {
    sidebarOpened.value = !sidebarOpened.value
  }

  return { activeSystem, sidebarOpened, setActiveSystem, toggleSidebar }
})
