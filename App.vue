<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'

const syncAuthState = () => {
	try {
		const userStore = useUserStore()
		const hasToken = !!uni.getStorageSync('access_token')
		if (userStore.isLoggedIn && !hasToken) {
			userStore.logout()
			return
		}
		if (hasToken && !userStore.isLoggedIn) {
			userStore.hydrate()
		}
	} catch (e) {}
}

onLaunch(() => {
	uni.$on('auth-expired', () => {
		try {
			const userStore = useUserStore()
			if (userStore.isLoggedIn) userStore.logout()
		} catch (e) {}
	})
	syncAuthState()
})
onShow(() => {
	syncAuthState()
})
onHide(() => {})
</script>

<style>
	page {
		background-color: #F5F6FA;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		font-size: 32rpx;
		color: #333333;
		box-sizing: border-box;
	}

	view, text, scroll-view {
		box-sizing: border-box;
	}

	image {
		display: block;
	}

	.flex-center {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.flex-between {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.text-ellipsis {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.safe-bottom {
		padding-bottom: constant(safe-area-inset-bottom);
		padding-bottom: env(safe-area-inset-bottom);
	}
</style>
