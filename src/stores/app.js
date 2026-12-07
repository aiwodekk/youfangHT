import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  const isMobile = ref(
    typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  )
  const mobileSidebarOpen = ref(false)

  function toggleSidebar() {
    if (isMobile.value) {
      mobileSidebarOpen.value = !mobileSidebarOpen.value
    } else {
      sidebarCollapsed.value = !sidebarCollapsed.value
    }
  }

  function closeMobileSidebar() {
    mobileSidebarOpen.value = false
  }

  function setMobile(value) {
    isMobile.value = value
    if (value) {
      sidebarCollapsed.value = false
      mobileSidebarOpen.value = false
    }
  }

  return {
    sidebarCollapsed,
    isMobile,
    mobileSidebarOpen,
    toggleSidebar,
    closeMobileSidebar,
    setMobile,
  }
})
