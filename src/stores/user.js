import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getUserInfo } from '@/api/auth'
import { getToken, setToken, removeToken } from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const userInfo = ref(null)
  const roles = ref([])

  async function login(loginForm) {
    const res = await loginApi(loginForm)
    const data = res.data
    token.value = data.access_token
    setToken(data.access_token)
    return data
  }

  async function fetchUserInfo() {
    const res = await getUserInfo()
    userInfo.value = res.data
    if (res.data?.role) {
      roles.value = [res.data.role === 3 ? 'super_admin' : res.data.role === 2 ? 'admin' : 'user']
    }
    return res.data
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    roles.value = []
    removeToken()
  }

  return { token, userInfo, roles, login, fetchUserInfo, logout }
})
