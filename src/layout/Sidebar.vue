<template>
  <div class="sidebar">
    <div class="logo" :class="{ collapsed: appStore.sidebarCollapsed }">
      <span v-if="!appStore.sidebarCollapsed">研学管理系统</span>
      <span v-else>研</span>
    </div>
    <el-menu
      :default-active="activeMenu"
      :collapse="appStore.sidebarCollapsed"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409eff"
      router
      :collapse-transition="false"
    >
      <template v-for="route in menuRoutes" :key="route.path">
        <el-menu-item :index="'/' + route.path">
          <el-icon>
            <component :is="route.meta?.icon || 'Document'" />
          </el-icon>
          <template #title>{{ route.meta?.title }}</template>
        </el-menu-item>
      </template>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const activeMenu = computed(() => route.path)

const menuRoutes = computed(() => {
  const mainRoute = router.options.routes.find((r) => r.path === '/')
  if (mainRoute && mainRoute.children) {
    return mainRoute.children.filter((child) => child.meta?.title)
  }
  return []
})
</script>

<style scoped lang="scss">
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 50px;
  line-height: 50px;
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  background: #263445;
  white-space: nowrap;
  overflow: hidden;

  &.collapsed {
    font-size: 14px;
  }
}

.el-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;
}
</style>
