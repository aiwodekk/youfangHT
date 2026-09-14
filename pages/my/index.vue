<template>
	<view class="page">
		<view class="header">
			<view v-if="userStore.isLoggedIn" class="user-info">
				<button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
					<image class="avatar" :src="avatarUrl || '/static/default-avatar.png'" mode="aspectFill" />
					<!-- <view class="avatar-edit">
						<text class="edit-icon">📷</text>
					</view> -->
				</button>
				<view class="user-text">
					<view class="nickname-row">
						<input
							class="nickname-input"
							type="nickname"
							:value="userStore.nickname"
							placeholder="点击设置昵称"
							placeholder-class="nickname-placeholder"
							@blur="onNicknameBlur"
						/>
					</view>
					<view class="phone-row" v-if="userStore.phone">
						<text class="phone">{{ userStore.phone }}</text>
					</view>
					<view class="phone-row" v-else>
						<button class="bind-phone-btn" open-type="getPhoneNumber" @getphonenumber="onGetPhoneNumber">
							<text class="bind-phone-text">绑定手机号</text>
						</button>
					</view>
				</view>
			</view>
			<view v-else class="login-hint" @click="doLogin">
				<view class="avatar avatar-placeholder">
					<image class="avatar-svg" src="/static/icons/头像男孩.svg" />
				</view>
				<view class="user-text">
					<text class="nickname">点击登录</text>
					<text class="phone">登录后享受更多服务</text>
				</view>
			</view>
		</view>

		<view class="order-nav">
			<view class="nav-header">
				<text class="nav-title">我的订单</text>
				<view class="nav-all" @click="goOrders">
					<text class="all-text">全部订单</text>
					<text class="all-arrow">›</text>
				</view>
			</view>
			<view class="order-grid">
				<view class="order-item" @click="goOrders('全部')">
					<view class="order-icon-wrap">
						<image class="order-icon" src="/static/icons/全部订单.png" />
					</view>
					<text class="order-name">全部</text>
				</view>
				<view class="order-item" @click="goOrders('未付款')">
					<view class="order-icon-wrap">
						<image class="order-icon2" src="/static/icons/待付款.png" />
					</view>
					<text class="order-name">待付款</text>
				</view>
				<view class="order-item" @click="goOrders('已付款')">
					<view class="order-icon-wrap">
						<image class="order-icon2" src="/static/icons/已付款.png" />
					</view>
					<text class="order-name">已付款</text>
				</view>
				<view class="order-item" @click="goOrders('退款')">
					<view class="order-icon-wrap">
						<image class="order-icon1" src="/static/icons/退款.png" />
					</view>
					<text class="order-name">退款/售后</text>
				</view>
			</view>
		</view>

		<view class="menu-section">
			<view class="menu-item" @click="goFavorite">
				<view class="menu-icon-wrap" style="background: rgba(#02898a, 0.1)">
					<image class="menu-icon" src="/static/icons/收藏1.svg" />
				</view>
				<text class="menu-name">我的收藏</text>
				<text class="menu-arrow">›</text>
			</view>
			<view class="menu-item" @click="goService">
				<view class="menu-icon-wrap" style="background: rgba(#00B894, 0.1)">
					<image class="menu-icon" src="/static/icons/微信.png" />
				</view>
				<text class="menu-name">联系客服</text>
				<text class="menu-arrow">›</text>
			</view>
			<!-- <view class="menu-item" v-if="userStore.isLoggedIn" @click="changeApplicationMethod">
				<view class="menu-icon-wrap" style="background: rgba(#9B59B6, 0.1)">
					<text class="menu-icon">🎓</text>
				</view>
				<text class="menu-name">报名方式</text>
				<text class="menu-value">{{ applicationMethodText }}</text>
				<text class="menu-arrow">›</text>
			</view> -->
			<!-- <view class="menu-item" @click="goSettings">
				<view class="menu-icon-wrap" style="background: rgba(#FDCB6E, 0.1)">
					<text class="menu-icon">⚙️</text>
				</view>
				<text class="menu-name">设置</text>
				<text class="menu-arrow">›</text>
			</view> -->
			<view class="menu-item" v-if="userStore.isLoggedIn" @click="doLogout">
				<view class="menu-icon-wrap" style="background: rgba(#E74C3C, 0.1)">
					<image class="menu-icon" src="/static/icons/退出.png" />
				</view>
				<text class="menu-name">退出登录</text>
				<text class="menu-arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAuth } from '@/composables/useAuth'
import { getPhoneNumber, uploadImage, updateUserMobile, updateUserInfo } from '@/api/user'
import { getImageUrl } from '@/utils/helpers'
import { openCustomerService } from '@/utils/service'

const userStore = useUserStore()
const { doLogin: loginApi, selectLoginMethod, persistApplicationMethod } = useAuth()

const avatarUrl = computed(() => getImageUrl(userStore.avatar))
const applicationMethodText = computed(() =>
	userStore.applicationMethod === 1 ? '学校报名' : '个人报名'
)

const doLogin = () => {
	selectLoginMethod((method) => {
		userStore.setApplicationMethod(method)
		persistApplicationMethod(method)
		loginApi()
	})
}

const goOrders = (tab) => {
	if (!userStore.isLoggedIn) { doLogin(); return }
	const query = tab ? `?tab=${encodeURIComponent(tab)}` : ''
	uni.navigateTo({ url: '/subpkg/order/index' + query })
}

const goFavorite = () => {
	if (!userStore.isLoggedIn) { doLogin(); return }
	uni.navigateTo({ url: '/subpkg/collection/index' })
}

const goService = () => {
	openCustomerService()
}

const goSettings = () => {
	if (!userStore.isLoggedIn) { doLogin(); return }
} 

const changeApplicationMethod = () => {
	if (!userStore.isLoggedIn) { doLogin(); return }
	selectLoginMethod((method) => {
		persistApplicationMethod(method)
		uni.showToast({ title: method === 1 ? '已切换为学校报名' : '已切换为个人报名', icon: 'none' })
	})
}

const doLogout = () => {
	uni.showModal({
		title: '提示',
		content: '确定退出登录吗？',
		success: (res) => {
			if (res.confirm) {
				userStore.logout()
				uni.showToast({ title: '已退出登录', icon: 'none' })
			}
		}
	})
}

const onGetPhoneNumber = async (e) => {
	if (e.detail.errMsg !== 'getPhoneNumber:ok') return
	try {
		const res = await getPhoneNumber(e.detail.code)
		const phone = res?.phone_info?.phoneNumber || res?.phone_info?.purePhoneNumber
		if (!phone) {
			uni.showToast({ title: '获取手机号失败', icon: 'none' })
			return
		}
		await updateUserMobile({ mobile: phone })
		userStore.updateInfo({ mobile: phone })
		uni.showToast({ title: '手机号绑定成功', icon: 'success' })
	} catch (err) {
		uni.showToast({ title: '绑定失败，请重试', icon: 'none' })
	}
}

const onChooseAvatar = async (e) => {
	const filePath = e.detail?.avatarUrl
	if (!filePath) return
	uni.showLoading({ title: '上传中...' })
	try {
		const url = await uploadImage(filePath)
		if (url) {
			await updateUserInfo({ avatarUrl: url })
			userStore.updateInfo({ avatar_url: url })
			uni.showToast({ title: '头像更新成功', icon: 'success' })
		}
	} catch (err) {
		uni.showToast({ title: '上传失败', icon: 'none' })
	} finally {
		uni.hideLoading()
	}
}

const onNicknameBlur = async (e) => {
	const value = (e.detail?.value || '').trim()
	if (!value || value === userStore.nickname) return
	try {
		await updateUserInfo({ nickName: value })
		userStore.updateInfo({ nick_name: value })
		uni.showToast({ title: '昵称更新成功', icon: 'success' })
	} catch (err) {
		uni.showToast({ title: '昵称更新失败', icon: 'none' })
	}
}

onMounted(() => {
	if (userStore.isLoggedIn) {
		userStore.fetchUser()
	}
})

onShareAppMessage(() => {
	return {
		title: '有方青少研学旅行',
		path: '/pages/my/index'
	}
})

onShareTimeline(() => {
	return { title: '有方青少研学旅行' }
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.header { background: $primary-gradient; padding-bottom: 40rpx; }
.user-info, .login-hint { display: flex; align-items: center; padding: 40rpx 32rpx; }
.avatar-btn { position: relative; flex-shrink: 0; width: 120rpx; height: 120rpx; padding: 0; margin: 0; background: transparent; border: none; line-height: 1; }
.avatar-btn::after { border: none; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; border: 4rpx solid rgba(255,255,255,0.5); flex-shrink: 0; }
.avatar-edit { position: absolute; bottom: 0; right: 0; width: 36rpx; height: 36rpx; background: rgba(255,255,255,0.9); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.edit-icon { font-size: 24rpx; }
.avatar-placeholder { background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; }
.avatar-svg { width: 88rpx; height: 88rpx; }
.user-text { margin-left: 24rpx; flex: 1; }
.nickname-row { display: flex; align-items: center; }
.nickname-input { font-size: 44rpx; font-weight: 700; color: #FFFFFF; min-height: 48rpx; padding: 0; }
.nickname-placeholder { color: rgba(255,255,255,0.7); font-weight: 400; }
.nickname { font-size: 44rpx; font-weight: 700; color: #FFFFFF; display: block; }
.phone-row { margin-top: 8rpx; }
.phone { font-size: $font-md; color: rgba(255,255,255,0.8); display: block; }
.bind-phone-btn { background: rgba(255,255,255,0.2); border: none; padding: 8rpx 22rpx; border-radius: 24rpx; margin: 0; line-height: 1.5; }
.bind-phone-btn::after { border: none; }
.bind-phone-text { font-size: $font-sm; color: rgba(255,255,255,0.9); }
.order-nav { background: #FFFFFF; margin: -20rpx 32rpx 0; border-radius: $radius-lg; padding: 32rpx; position: relative; z-index: 1; box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06); }
.nav-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24rpx; }
.nav-title { font-size: 44rpx; font-weight: 700; color: $text-primary; }
.nav-all { display: flex; align-items: center; }
.all-text { font-size: $font-sm; color: $text-placeholder; }
.all-arrow { font-size: $font-xl; color: $text-placeholder; margin-left: 4rpx; }
.order-grid { display: flex; justify-content: space-between; }
.order-item { display: flex; flex-direction: column; align-items: center; width: 25%; }
// background: $bg-page;
.order-icon-wrap { width: 100rpx; height: 100rpx; border-radius: 50%;  display: flex; align-items: center; justify-content: center; margin-bottom: 12rpx; }
.order-icon { width: 80rpx; height: 80rpx; }
.order-icon1 { width: 90rpx; height: 90rpx; }
.order-icon2 { width: 100rpx; height: 100rpx; }
.order-name { font-size: $font-md; color: $text-secondary; }
.menu-section { background: #FFFFFF; margin: 20rpx 32rpx; border-radius: $radius-lg; padding: 8rpx 0; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.menu-item { display: flex; align-items: center; padding: 28rpx 32rpx; }
.menu-icon-wrap { width: 100rpx; height: 100rpx; border-radius: $radius-md; display: flex; align-items: center; justify-content: center; margin-right: 24rpx; }
.menu-icon { width: 60rpx; height: 60rpx; }
.menu-name { flex: 1; font-size: 40rpx; color: $text-primary; font-weight: 500; }
.menu-value { font-size: $font-sm; color: $text-secondary; margin-right: 8rpx; }
.menu-arrow { font-size: $font-xl; color: $text-placeholder; }
</style>
