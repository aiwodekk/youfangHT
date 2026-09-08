import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'

const Layout = () => import('@/layout/index.vue')

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '课程信息管理', icon: 'Reading' },
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('@/views/order/index.vue'),
        meta: { title: '查看订单信息', icon: 'Document' },
      },
      {
        path: 'refund',
        name: 'Refund',
        component: () => import('@/views/refund/index.vue'),
        meta: { title: '退款管理', icon: 'Money' },
      },
      {
        path: 'school',
        name: 'School',
        component: () => import('@/views/school/index.vue'),
        meta: { title: '学校管理', icon: 'School' },
      },
      {
        path: 'information',
        name: 'Information',
        component: () => import('@/views/information/index.vue'),
        meta: { title: '资讯管理', icon: 'Document' },
      },
{
        path: 'cloth-size',
        name: 'ClothSize',
        component: () => import('@/views/cloth-size/index.vue'),
        meta: { title: '衣服尺码管理', icon: 'Document' },
      },
      {
        path: 'pre-trip-notice',
        name: 'PreTripNotice',
        component: () => import('@/views/pre-trip-notice/index.vue'),
        meta: { title: '行前告知书管理', icon: 'Document' },
      },
      {
        path: 'service-agreement',
        name: 'ServiceAgreement',
        component: () => import('@/views/service-agreement/index.vue'),
        meta: { title: '服务协议管理', icon: 'Document' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '修改密码', icon: 'Lock' },
      },
    ],
  },
  {
    path: '/404',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404' },
  },
  {
    path: '/401',
    component: () => import('@/views/error/401.vue'),
    meta: { title: '401' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

const whiteList = ['/login', '/404', '/401']

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  document.title = to.meta.title ? `${to.meta.title} - 北师研学系统` : '北师研学系统'
  const token = getToken()
  if (token) {
    if (to.path === '/login') {
      next('/')
      NProgress.done()
    } else {
      next()
    }
  } else {
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})

export default router
