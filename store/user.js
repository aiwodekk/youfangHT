import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { wxLogin as wxLoginApi } from '@/api/auth'
import { getUserInfo as fetchUserInfoApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
	const token = ref(uni.getStorageSync('access_token') || '')
	const userId = ref(uni.getStorageSync('user_id') || '')
	const userInfo = ref(uni.getStorageSync('userInfo') || null)

	const isLoggedIn = computed(() => !!token.value)
	const nickname = computed(() => userInfo.value?.nick_name || userInfo.value?.nickname || '有方用户')
	const avatar = computed(() => userInfo.value?.avatar_url || userInfo.value?.avatar || '')
	const phone = computed(() => userInfo.value?.mobile || '')
	const storedMethod = uni.getStorageSync('personalSchool')
	const applicationMethod = ref(storedMethod === '' || storedMethod == null ? 0 : Number(storedMethod))

	const setApplicationMethod = (method) => {
		applicationMethod.value = Number(method)
		uni.setStorageSync('personalSchool', String(method))
		if (userInfo.value) {
			userInfo.value = { ...userInfo.value, personalSchool: Number(method) }
			uni.setStorageSync('userInfo', userInfo.value)
		}
	}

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
				if (res.personal_school != null) {
					applicationMethod.value = Number(res.personal_school)
					uni.setStorageSync('personalSchool', String(res.personal_school))
				}
			}
		} catch (e) {
			console.error('获取用户信息失败', e)
		}
	}

	const logout = () => {
		token.value = ''
		userId.value = ''
		userInfo.value = null
		applicationMethod.value = 0
		uni.removeStorageSync('access_token')
		uni.removeStorageSync('user_id')
		uni.removeStorageSync('userInfo')
		uni.removeStorageSync('personalSchool')
	}

	const hydrate = () => {
		token.value = uni.getStorageSync('access_token') || ''
		userId.value = uni.getStorageSync('user_id') || ''
		userInfo.value = uni.getStorageSync('userInfo') || null
		const m = uni.getStorageSync('personalSchool')
		applicationMethod.value = m === '' || m == null ? 0 : Number(m)
		if (!token.value) {
			userId.value = ''
			userInfo.value = null
		}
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
		applicationMethod,
		setApplicationMethod,
		login,
		fetchUser,
		logout,
		hydrate,
		updateInfo
	}
})
