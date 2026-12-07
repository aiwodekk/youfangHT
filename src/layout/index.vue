<template>
  <el-container class="layout-container">
    <div
      v-if="appStore.isMobile && appStore.mobileSidebarOpen"
      class="layout-backdrop"
      @click="appStore.closeMobileSidebar"
    />
    <el-aside
      :width="asideWidth"
      class="layout-aside"
      :class="{ 'is-mobile': appStore.isMobile, 'is-open': appStore.mobileSidebarOpen }"
    >
      <Sidebar @navigate="appStore.closeMobileSidebar" />
    </el-aside>
    <el-container>
      <el-header class="layout-header">
        <Header />
      </el-header>
      <el-main class="layout-main">
        <router-view v-slot="{ Component }">
          <transition name="slide-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
      <el-footer class="layout-footer" height="40px">
        <Footer />
      </el-footer>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
import Footer from './Footer.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const asideWidth = computed(() => {
  if (appStore.isMobile) return '220px'
  return appStore.sidebarCollapsed ? '64px' : '220px'
})

let mediaQuery = null
function handleMediaChange(event) {
  appStore.setMobile(event.matches)
}

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 768px)')
  appStore.setMobile(mediaQuery.matches)
  mediaQuery.addEventListener('change', handleMediaChange)
})

onBeforeUnmount(() => {
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', handleMediaChange)
  }
})
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
}

.layout-aside {
  background-color: #304156;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.layout-aside.is-mobile {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 2001;
  width: 220px;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.25);
}

.layout-aside.is-mobile.is-open {
  transform: translateX(0);
}

.layout-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 2000;
}

.layout-header {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0;
  height: 50px;
  line-height: 50px;
  z-index: 1;
}

.layout-main {
  background: #f0f2f5;
  padding: 16px;
  overflow-y: auto;
}

.layout-footer {
  background: #fafafa;
  text-align: center;
  font-size: 12px;
  color: #999;
  line-height: 40px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 768px) {
  .layout-main {
    padding: 10px;
  }
}
</style>
