<template>
	<view class="page">
		<!-- 课程信息 -->
		<view class="course-card">
			<view class="card-info">
				<text class="course-name text-ellipsis">{{ order.courseName || '活动课程' }}</text>
				<view class="course-meta">
					<text class="meta-item">{{ order.departureLocation || '待定' }}</text>
					<text class="meta-sep">·</text>
					<text class="meta-item">{{ order.quantity || 1 }}人</text>
				</view>
			</view>
		</view>

		<!-- 支付金额 -->
		<view class="amount-card">
			<text class="amount-label">订单金额</text>
			<view class="amount-price">
				<text class="price-symbol">¥</text>
				<text class="price-num">{{ payAmount }}</text>
			</view>
		</view>

		<!-- 支付方式 -->
		<view class="pay-method-card">
			<text class="card-title">支付方式</text>
			<view class="method-item active" @click="selectMethod('wechat')">
				<view class="method-left">
					<image class="order-icon" src="/static/icons/微信.svg" />
					<text class="method-name">微信支付</text>
				</view>
				<view class="method-check" :class="{ active: payMethod === 'wechat' }">
					<text v-if="payMethod === 'wechat'" class="check-icon">✓</text>
				</view>
			</view>
		</view>

		<!-- 底部支付按钮 -->
		<view class="bottom-bar safe-bottom">
			<view class="pay-btn" :class="{ disabled: paying }" @click="handlePay">
				<text class="pay-text">{{ paying ? '支付中...' : '确认支付' }}</text>
				<text class="pay-price">¥{{ payAmount }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { prepay, wechatPrepay } from '@/api/payment'
import { useAuth } from '@/composables/useAuth'

const { requireLogin } = useAuth()

const order = ref({})
const payAmount = ref('0')
const payMethod = ref('wechat')
const paying = ref(false)

const buildPayParams = (res) => {
	if (!res || typeof res !== 'object') return null
	const sign = res.paySign || res.sign
	const pkg = res.package
	if (!pkg || !sign) return null
	return {
		timeStamp: String(res.timeStamp != null ? res.timeStamp : res.time_stamp),
		nonceStr: res.nonceStr || res.nonce_str || '',
		package: pkg,
		signType: res.signType || 'RSA',
		paySign: sign
	}
}

const redirectToResult = (orderCode = order.value.orderCode) => {
	uni.redirectTo({
		url: `/subpkg/payment-result/index?orderCode=${orderCode}&price=${payAmount.value}`
	})
}

const handlePay = async () => {
	if (paying.value) return
	paying.value = true

	try {
		const loggedIn = await requireLogin()
		if (!loggedIn) return

		const orderData = uni.getStorageSync('orderData') || {}

		const prepayRes = await prepay({
			course_id: orderData.course_id,
			course_rule_id: orderData.course_rule_id,
			departure_time: orderData.departure_time,
			original_price: Number(orderData.original_price) || 0,
			discount_price: Number(orderData.discount_price) || 0,
			num: orderData.num || 1,
			on_off: orderData.on_off || 0,
			personal_school: orderData.personalSchool || 0,
			students: orderData.students || [],
			guardians: orderData.guardians || []
		})

		const orderCode = prepayRes?.order_code
		if (!orderCode) {
			uni.showToast({ title: '创建订单失败', icon: 'none' })
			return
		}

		const wechatRes = await wechatPrepay(orderCode)
		const params = buildPayParams(wechatRes)

		if (params) {
			uni.requestPayment({
				provider: 'wxpay',
				...params,
				success: () => redirectToResult(orderCode),
				fail: (err) => {
					if (err.errMsg !== 'requestPayment:fail cancel') {
						uni.showToast({ title: '支付失败', icon: 'none' })
					}
				}
			})
		} else {
			// TEST_PAYMENT 或仅创建订单模式：直接进入支付结果页
			redirectToResult(orderCode)
		}
	} catch (e) {
		uni.showToast({ title: '创建订单失败', icon: 'none' })
	} finally {
		paying.value = false
	}
}

onMounted(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage.options

	const stored = uni.getStorageSync('orderData')
	if (stored) {
		order.value = stored
		payAmount.value = stored.totalPrice || options.price || '0'
	} else {
		payAmount.value = options.price || '0'
		order.value = { courseId: options.courseId, orderCode: options.orderCode, quantity: options.quantity }
	}
})

onUnmounted(() => {
	uni.removeStorageSync('orderData')
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
	padding-bottom: 140rpx;
}

.course-card {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	box-shadow: $shadow-sm;
}

.course-name {
	font-size: $font-md;
	font-weight: 600;
	color: $text-primary;
	display: block;
	margin-bottom: 12rpx;
}

.course-meta {
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.meta-item {
	font-size: $font-sm;
	color: $text-secondary;
}

.meta-sep {
	color: $text-placeholder;
}

.amount-card {
	margin: 0 32rpx 20rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	box-shadow: $shadow-sm;
	text-align: center;
}

.amount-label {
	font-size: $font-sm;
	color: $text-placeholder;
	display: block;
	margin-bottom: 16rpx;
}

.amount-price {
	display: flex;
	align-items: baseline;
	justify-content: center;
}

.price-symbol {
	font-size: $font-lg;
	color: $price-color;
	font-weight: 600;
}

.price-num {
	font-size: 64rpx;
	color: $price-color;
	font-weight: 700;
}

.pay-method-card {
	margin: 0 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	box-shadow: $shadow-sm;
}

.card-title {
	font-size: $font-md;
	font-weight: 600;
	color: $text-primary;
	display: block;
	margin-bottom: 24rpx;
}

.method-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 24rpx 0;
	border-bottom: 1rpx solid $border-light;
}

.method-item:last-child {
	border-bottom: none;
}

.method-left {
	display: flex;
	align-items: center;
}

.method-icon {
	font-size: 44rpx;
	margin-right: 20rpx;
}

.method-name {
	font-size: $font-base;
	color: $text-primary;
}

.method-check {
	width: 40rpx;
	height: 40rpx;
	border-radius: 50%;
	border: 2rpx solid $border-color;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s;
}

.method-check.active {
	background: $primary;
	border-color: $primary;
}

.check-icon {
	font-size: 28rpx;
	color: #FFFFFF;
}

.bottom-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 16rpx 32rpx;
	background: #FFFFFF;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
	z-index: 100;
}

.pay-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 96rpx;
	background: $primary-gradient;
	border-radius: $radius-full;
}

.pay-btn.disabled {
	opacity: 0.6;
}

.pay-text {
	font-size: $font-lg;
	color: #FFFFFF;
	font-weight: 600;
	margin-right: 16rpx;
}

.pay-price {
	font-size: $font-lg;
	color: #FFFFFF;
	font-weight: 700;
}
.order-icon {
	width: 50rpx;
	height: 50rpx;
	margin-right: 20rpx;
}
</style>
