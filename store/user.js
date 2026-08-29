import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { wxLogin as wxLoginApi } from '@/api/auth'
import { getUserInfo as fetchUserInfoApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
	const token = ref(uni.getStorageSync('access_token') || '')
	const userId = ref(uni.getStorageSync('user_id') || '')
	const userInfo = ref(uni.getStorageSync('userInfo') || null)

	const isLoggedIn = computed(() => !!token.value)
	const nickname = computed(() => userInfo.value?.nick_name || userInfo.value?.nickname || '有方研学用户')
	const avatar = computed(() => userInfo.value?.avatar_url || userInfo.value?.avatar || '')
	const phone = computed(() => userInfo.value?.mobile || '')

	const login = async (wxCode) => {
		try {
			const res = await wxLoginApi({ code: wxCode })
			if (res && res.access_token) {
				token.value = res.access_token
				userId.value = res.user_id
				uni.setStorageSync('access_token', res.access_token)
				uni.setStorageSync('user_id', String(res.user_id))
				await fetchUser()
				return true
			}
			return false
		} catch (e) {
			return false
		}
	}

	const fetchUser = async () => {
		try {
			const res = await fetchUserInfoApi()
			if (res) {
				userInfo.value = res
				uni.setStorageSync('userInfo', res)
			}
		} catch (e) {
			console.error('获取用户信息失败', e)
		}
	}

	const logout = () => {
		token.value = ''
		userId.value = ''
		userInfo.value = null
		uni.removeStorageSync('access_token')
		uni.removeStorageSync('user_id')
		uni.removeStorageSync('userInfo')
	}

	const updateInfo = (info) => {
		userInfo.value = { ...userInfo.value, ...info }
		uni.setStorageSync('userInfo', userInfo.value)
	}

	return {
		token,
		userId,
		userInfo,
		isLoggedIn,
		nickname,
		avatar,
		phone,
		login,
		fetchUser,
		logout,
		updateInfo
	}
})
