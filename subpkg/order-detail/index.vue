<template>
	<view class="page">
		<!-- 状态区 -->
		<view class="status-section" :class="'status-' + orderStatus">
			<text class="status-icon">{{ statusIcon }}</text>
			<text class="status-label">{{ statusText }}</text>
		</view>

		<!-- 订单信息 -->
		<view class="info-card">
			<view class="card-title">
				<view class="title-indicator"></view>
				<text class="title-text">订单信息</text>
			</view>
			<view class="info-rows">
				<view class="info-row">
					<text class="row-label">订单编号</text>
					<text class="row-value" selectable>{{ order.orderCode }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">课程名称</text>
					<text class="row-value">{{ order.courseName }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">出发地</text>
					<text class="row-value">{{ order.departureLocation }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">目的地</text>
					<text class="row-value">{{ order.position }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">出发时间</text>
					<text class="row-value">{{ order.departureTime }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">购买数量</text>
					<text class="row-value">{{ order.quantity }}人</text>
				</view>
				<view class="info-row">
					<text class="row-label">订单金额</text>
					<text class="row-value price">¥{{ order.totalPrice || order.amount }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">创建时间</text>
					<text class="row-value">{{ order.createTime }}</text>
				</view>
			</view>
		</view>

		<!-- 学员信息 -->
		<view v-if="students.length > 0" class="info-card">
			<view class="card-title">
				<view class="title-indicator"></view>
				<text class="title-text">学员信息</text>
			</view>
			<view v-for="(s, i) in students" :key="i" class="student-info">
				<view class="info-rows">
					<view class="info-row">
						<text class="row-label">姓名</text>
						<text class="row-value">{{ s.name }}</text>
					</view>
					<view class="info-row">
						<text class="row-label">性别</text>
						<text class="row-value">{{ s.gender }}</text>
					</view>
					<view class="info-row">
						<text class="row-label">学校</text>
						<text class="row-value">{{ s.school }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 底部操作 -->
		<view v-if="orderStatus === 'pending'" class="bottom-bar safe-bottom">
			<view class="btn-cancel" @click="handleCancel">
				<text class="btn-text">取消订单</text>
			</view>
			<view class="btn-pay" @click="handlePay">
				<text class="btn-text">立即支付</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { closeOrder } from '@/api/payment'
import { getOrderDetail } from '@/api/order'
import { useAuth } from '@/composables/useAuth'

const { requireLogin } = useAuth()
const order = ref({})
const students = ref([])

const orderStatus = computed(() => {
	const s = Number(order.value.status)
	if (s === 1 || s === 2) return 'pending'
	if (s === 3) return 'paid'
	if (s === 0 || s === 8) return 'cancelled'
	if (s === 4 || s === 5 || s === 6 || s === 7) return 'refund'
	return 'pending'
})

const statusIcon = computed(() => {
	const map = { pending: '⏳', paid: '✅', cancelled: '❌', refund: '🔄' }
	return map[orderStatus.value] || '⏳'
})

const statusText = computed(() => {
	const map = { pending: '等待付款', paid: '付款完成', cancelled: '已经取消', refund: '退款中' }
	return map[orderStatus.value] || '等待付款'
})

const handleCancel = () => {
	uni.showModal({
		title: '提示',
		content: '确定取消该订单吗？',
		success: async (res) => {
			if (res.confirm) {
				try {
					await closeOrder({ orderCode: order.value.orderCode })
					order.value.status = 4
					uni.showToast({ title: '订单已取消', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: '取消失败', icon: 'none' })
				}
			}
		}
	})
}

const handlePay = () => {
	requireLogin(() => {
		uni.navigateTo({
			url: `/subpkg/payment/index?orderCode=${order.value.orderCode}&price=${order.value.totalPrice || order.value.amount}`
		})
	})
}

onMounted(async () => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage?.options || {}
	const stored = uni.getStorageSync('orderDetail')

	if (stored && stored.orderCode && (!options.orderCode || stored.orderCode === options.orderCode)) {
		order.value = stored
		if (stored.studentInfos) {
			students.value = stored.studentInfos
		}
		return
	}

	const code = options.orderCode || stored?.orderCode
	if (code) {
		order.value = { ...order.value, orderCode: code }
		try {
			const detail = await getOrderDetail(code)
			if (detail) {
				order.value = detail
				if (detail.studentInfos || detail.students) {
					students.value = detail.studentInfos || detail.students
				}
			}
		} catch (e) {}
	} else if (stored) {
		order.value = stored
		if (stored.studentInfos) students.value = stored.studentInfos
	}
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
	padding-bottom: 140rpx;
}

.status-section {
	padding: 48rpx 32rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.status-section.status-pending { background: linear-gradient(135deg, #F57C00, #FFB74D); }
.status-section.status-paid { background: $primary-gradient; }
.status-section.status-cancelled { background: linear-gradient(135deg, #999999, #CCCCCC); }
.status-section.status-refund { background: linear-gradient(135deg, #FB8C00, #FFCC80); }

.status-icon {
	font-size: 72rpx;
	margin-bottom: 16rpx;
}

.status-label {
	font-size: $font-xl;
	font-weight: 700;
	color: #FFFFFF;
}

.info-card {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	box-shadow: $shadow-sm;
}

.card-title {
	display: flex;
	align-items: center;
	margin-bottom: 24rpx;
}

.title-indicator {
	width: 6rpx;
	height: 28rpx;
	background: $primary;
	border-radius: 3rpx;
	margin-right: 12rpx;
}

.title-text {
	font-size: $font-md;
	font-weight: 700;
	color: $text-primary;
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
	text-align: right;
	max-width: 60%;
}

.row-value.price {
	color: $price-color;
	font-weight: 700;
	font-size: $font-md;
}

.student-info {
	margin-bottom: 20rpx;
	padding-bottom: 20rpx;
	border-bottom: 1rpx solid $border-light;
}

.student-info:last-child {
	border-bottom: none;
	margin-bottom: 0;
}

.bottom-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #FFFFFF;
	display: flex;
	padding: 16rpx 32rpx;
	gap: 24rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
	z-index: 100;
}

.btn-cancel, .btn-pay {
	flex: 1;
	height: 80rpx;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-cancel {
	background: $bg-page;
	border: 2rpx solid $border-color;
}

.btn-cancel .btn-text {
	color: $text-secondary;
	font-size: $font-base;
}

.btn-pay {
	background: $primary-gradient;
}

.btn-pay .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}
</style>
