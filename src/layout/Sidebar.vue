<template>
  <div class="sidebar">
    <div class="logo" :class="{ collapsed: appStore.sidebarCollapsed }">
      <img v-if="!appStore.sidebarCollapsed" class="logo-icon" src="@/assets/logo.svg" alt="" />
      <span v-if="!appStore.sidebarCollapsed">研学管理系统</span>
      <span v-else>研</span>
    </div>
    <el-menu
      :default-active="activeMenu"
      :collapse="appStore.sidebarCollapsed"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#fff"
      router
      :collapse-transition="false"
      @select="handleSelect"
    >
      <template v-for="route in menuRoutes" :key="route.path">
        <el-tooltip
          :disabled="!appStore.sidebarCollapsed"
          :content="route.meta?.title"
          placement="right"
        >
          <el-menu-item :index="'/' + route.path" class="menu-item">
            <el-icon>
              <component :is="route.meta?.icon || 'Document'" />
            </el-icon>
            <template #title>{{ route.meta?.title }}</template>
          </el-menu-item>
        </el-tooltip>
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

const emit = defineEmits(['navigate'])

function handleSelect() {
  emit('navigate')
}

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
  font-size: 16px;
  font-weight: 600;
  background: #263445;
  white-space: nowrap;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  letter-spacing: 1px;

  .logo-icon {
    width: 24px;
    height: 24px;
  }

  &.collapsed {
    font-size: 14px;
    letter-spacing: 0;
  }
}

.el-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;

  :deep(.el-menu-item) {
    position: relative;
    height: 48px;
    line-height: 48px;
    font-size: 14px;
    transition: all 0.2s;

    &:hover {
      background-color: #263445 !important;
    }

    &.is-active {
      background-color: #409eff !important;
      color: #fff !important;
      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: #fff;
        border-radius: 0 2px 2px 0;
      }
    }
  }
}
</style>
