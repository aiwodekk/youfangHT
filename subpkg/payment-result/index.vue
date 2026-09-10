<template>
	<view class="page">
		<!-- 成功图标 -->
		<view class="success-section">
			<view class="success-icon">
				<text class="icon-text">✅</text>
			</view>
			<text class="success-title">支付成功</text>
			<text class="success-subtitle">感谢您的信任，祝您活动之旅愉快！</text>
		</view>

		<!-- 金额信息 -->
		<view class="info-card">
			<view class="info-row">
				<text class="row-label">支付金额</text>
				<text class="row-value price">¥{{ price }}</text>
			</view>
			<view class="info-row">
				<text class="row-label">订单编号</text>
				<text class="row-value" selectable>{{ orderCode }}</text>
			</view>
		</view>

		<!-- 提示信息 -->
		<!-- <view class="notice-card">
			<text class="notice-title">温馨提示</text>
			<text class="notice-text">1. 报名成功后会有研学导师与您联系</text>
			<text class="notice-text">2. 出发前一天请确认行程信息</text>
			<text class="notice-text">3. 如有疑问请联系客服</text>
		</view> -->

		<!-- 底部按钮 -->
		<view class="bottom-buttons">
			<view class="btn-detail" @click="goOrderDetail">
				<text class="btn-text">查看订单详情</text>
			</view>
			<view class="btn-home" @click="goHome">
				<text class="btn-text">返回首页</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { formatPrice } from '@/utils/helpers'

const orderCode = ref('')
const price = ref('0')

const goOrderDetail = () => {
	uni.redirectTo({
		url: `/subpkg/order-detail/index?orderCode=${orderCode.value}`
	})
}

const goHome = () => {
	uni.switchTab({ url: '/pages/home/index' })
}

onMounted(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage.options
	orderCode.value = options.orderCode || ''
	price.value = formatPrice(options.price) || '0'
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
}

.success-section {
	background: #FFFFFF;
	padding: 80rpx 32rpx 60rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.success-icon {
	width: 144rpx;
	height: 144rpx;
	border-radius: 50%;
	background: #E8F5E9;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 32rpx;
}

.icon-text {
	font-size: 72rpx;
}

.success-title {
	font-size: $font-xl;
	font-weight: 700;
	color: $text-primary;
	margin-bottom: 12rpx;
}

.success-subtitle {
	font-size: $font-sm;
	color: $text-secondary;
}

.info-card {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	box-shadow: $shadow-sm;
}

.info-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 16rpx 0;
	border-bottom: 1rpx solid $border-light;
}

.info-row:last-child {
	border-bottom: none;
}

.row-label {
	font-size: $font-sm;
	color: $text-placeholder;
}

.row-value {
	font-size: $font-sm;
	color: $text-primary;
}

.row-value.price {
	color: $price-color;
	font-size: $font-lg;
	font-weight: 700;
}

.notice-card {
	margin: 0 32rpx 40rpx;
	background: #FFF8E1;
	border-radius: $radius-lg;
	padding: 28rpx;
}

.notice-title {
	font-size: $font-base;
	font-weight: 600;
	color: #F57C00;
	display: block;
	margin-bottom: 16rpx;
}

.notice-text {
	font-size: $font-sm;
	color: #F57C00;
	display: block;
	line-height: 1.8;
}

.bottom-buttons {
	display: flex;
	padding: 32rpx;
	gap: 24rpx;
}

.btn-detail, .btn-home {
	flex: 1;
	height: 88rpx;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-detail {
	background: $primary-gradient;
}

.btn-detail .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}

.btn-home {
	background: #FFFFFF;
	border: 2rpx solid $border-color;
}

.btn-home .btn-text {
	color: $text-secondary;
	font-size: $font-base;
}
</style>
