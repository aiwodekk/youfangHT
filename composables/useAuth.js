import { useUserStore } from '@/store/user'
import { updateUserApplicationMethod } from '@/api/actions'

export function useAuth() {
	const userStore = useUserStore()

	const persistApplicationMethod = async (method) => {
		userStore.setApplicationMethod(method)
		try {
			await updateUserApplicationMethod({ personalSchool: Number(method) })
		} catch (e) {
			console.error('保存报名方式失败', e)
		}
	}

	const requireLogin = (callback) => {
		if (userStore.isLoggedIn) {
			callback && callback()
			return true
		}
		uni.showModal({
			title: '提示',
			content: '请先登录',
			confirmText: '去登录',
			success: (res) => {
				if (res.confirm) {
					selectLoginMethod(() => doLogin(callback))
				}
			}
		})
		return false
	}

	const selectLoginMethod = (after) => {
		wx.showActionSheet({
			itemList: ['以学校报名', '以个人报名'],
			success: (res) => {
				after && after(res.tapIndex === 0 ? 1 : 0)
			},
			fail: () => {}
		})
	}

	const doLogin = async (callback, applicationMethod) => {
		try {
			const loginRes = await new Promise((resolve, reject) => {
				uni.login({ provider: 'weixin', success: resolve, fail: reject })
			})
			const success = await userStore.login(loginRes.code)
			if (success) {
				if (applicationMethod != null) {
					await persistApplicationMethod(applicationMethod)
				} else if (userStore.applicationMethod == null) {
					selectLoginMethod(async (method) => {
						await persistApplicationMethod(method)
					})
				}
				uni.showToast({ title: '登录成功', icon: 'success' })
				if (callback) {
					setTimeout(() => callback(), 500)
				}
				promptBindPhone()
			} else {
				uni.showToast({ title: '登录失败，请重试', icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: '登录失败', icon: 'none' })
		}
	}

	const promptBindPhone = () => {
		if (userStore.phone) return
		setTimeout(() => {
			uni.showModal({
				title: '绑定手机号',
				content: '为了保障您的订单安全，请绑定手机号',
				confirmText: '去绑定',
				cancelText: '暂不绑定',
				success: (res) => {
					if (res.confirm) {
						uni.navigateTo({ url: '/pages/my/index' })
					}
				}
			})
		}, 1000)
	}

	return { requireLogin, doLogin, selectLoginMethod, persistApplicationMethod, isLoggedIn: userStore.isLoggedIn }
}
