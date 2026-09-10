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
				<view class="info-row" v-if="orderStatus === 'rejected'">
					<text class="row-label">拒绝理由</text>
					<text class="row-value">{{ rejectReason }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">订单编号</text>
					<text class="row-value" selectable>{{ order.code }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">课程名称</text>
					<text class="row-value">{{ courseMeta.title }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">出发地</text>
					<text class="row-value">{{ courseMeta.departure }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">目的地</text>
					<text class="row-value">{{ courseMeta.destination }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">出发时间</text>
					<text class="row-value">{{ order.departure_time }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">购买数量</text>
					<text class="row-value">{{ order.num }}人</text>
				</view>
				<view class="info-row">
					<text class="row-label">订单金额</text>
					<text class="row-value price">¥{{ amount }}</text>
				</view>
				<view class="info-row">
					<text class="row-label">创建时间</text>
					<text class="row-value">{{ createTime }}</text>
				</view>
			</view>
		</view>

		<!-- 行前告知书 -->
		<view class="info-card">
			<view class="card-title">
				<view class="title-indicator"></view>
				<text class="title-text">行前告知书</text>
			</view>
			<view class="notice-body" @tap="openNotice">
				<text v-if="order.signature_url" class="notice-status done">已签署</text>
				<text v-else class="notice-status todo">查看 / 签署</text>
				<text class="notice-arrow">›</text>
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
						<text class="row-value">{{ s.gender === 2 ? '女' : '男' }}</text>
					</view>
					<view class="info-row">
						<text class="row-label">学校</text>
						<text class="row-value">{{ s.education }}</text>
					</view>
					<view class="info-row">
						<text class="row-label">年级</text>
						<text class="row-value">{{ s.grade }}</text>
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

		<!-- 商家拒绝：再次发起退款 -->
		<view v-if="orderStatus === 'rejected'" class="bottom-bar safe-bottom">
			<view class="btn-refund" @click="handleRefundAgain">
				<text class="btn-text">再次发起退款</text>
			</view>
		</view>

		<NoticeSign v-model="showNoticeSign" @confirm="handleSigned" />
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { closeOrder, wechatPrepay, requestRefund } from '@/api/payment'
import { getOrderDetail, saveOrderSignature } from '@/api/order'
import { getCourseDetail } from '@/api/course'
import { formatDate } from '@/utils/helpers'
import { useAuth } from '@/composables/useAuth'
import NoticeSign from '@/components/NoticeSign.vue'

const { requireLogin } = useAuth()
const order = ref({})
const students = ref([])
const courseMeta = ref({})
const showNoticeSign = ref(false)

const amount = computed(() => {
	const price = Number(order.value.discount_price) || 0
	return price.toFixed(2)
})

const createTime = computed(() => formatDate(order.value.create_time))

const orderStatus = computed(() => {
	const s = Number(order.value.status)
	if (s === 3) return 'completed'
	if (s === 0) return 'cancelled'
	if (s === 1) return 'rejected'
	if (s === 4) return 'refunding'
	if (s === 6) return 'refunded'
	if (s === 5) return 'other'
	return 'pending'
})

const statusIcon = computed(() => {
	const map = { pending: '⏳', completed: '✅', cancelled: '❌', rejected: '⛔', refunding: '🔄', refunded: '💸', other: '❓' }
	return map[orderStatus.value] || '⏳'
})

const statusText = computed(() => {
	const map = { pending: '待支付', completed: '已支付', cancelled: '已取消', rejected: '商家拒绝', refunding: '待退款', refunded: '已退款', other: '其他' }
	return map[orderStatus.value] || '待支付'
})

const rejectReason = computed(() => {
	return order.value.comment || '暂无'
})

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

const enrichCourse = async () => {
	const cid = order.value.course_id
	if (!cid) return
	try {
		const detail = await getCourseDetail(cid)
		courseMeta.value = {
			title: detail?.course?.name || '研学课程',
			departure: detail?.rules?.[0]?.departure_location || '',
			destination: detail?.course?.position || ''
		}
	} catch (e) {}
}

const handleCancel = () => {
	uni.showModal({
		title: '提示',
		content: '确定取消该订单吗？',
		success: async (res) => {
			if (res.confirm) {
				try {
					await closeOrder(order.value.code)
					order.value.status = 0
					uni.showToast({ title: '订单已取消', icon: 'none' })
				} catch (e) {
					uni.showToast({ title: '取消失败', icon: 'none' })
				}
			}
		}
	})
}

const handleRefundAgain = () => {
	uni.showModal({
		title: '提示',
		content: '确定再次发起退款申请吗？审核通过后金额将原路退回。',
		success: async (res) => {
			if (!res.confirm) return
			try {
				await requestRefund({ code: order.value.code })
				order.value.status = 4
				uni.showToast({ title: '退款申请已提交', icon: 'none' })
			} catch (e) {
				console.error('再次发起退款失败', e)
				uni.showToast({ title: '申请失败', icon: 'none' })
			}
		}
	})
}

const handlePay = () => {
	requireLogin(async () => {
		try {
			const res = await wechatPrepay(order.value.code)
			const params = buildPayParams(res)
			if (params) {
				uni.requestPayment({
					provider: 'wxpay',
					...params,
					success: () => uni.redirectTo({ url: `/subpkg/payment-result/index?orderCode=${order.value.code}&price=${amount.value}` }),
					fail: (err) => {
						if (err.errMsg !== 'requestPayment:fail cancel') {
							uni.showToast({ title: '支付失败', icon: 'none' })
						}
					}
				})
			} else {
				uni.redirectTo({ url: `/subpkg/payment-result/index?orderCode=${order.value.code}&price=${amount.value}` })
			}
		} catch (e) {
			uni.showToast({ title: '支付失败', icon: 'none' })
		}
	})
}

const openNotice = () => {
	showNoticeSign.value = true
}

const handleSigned = async (signatureUrl) => {
	if (!order.value.code) return
	try {
		await saveOrderSignature(order.value.code, signatureUrl)
		order.value.signature_url = signatureUrl
		uni.showToast({ title: '签署成功', icon: 'success' })
	} catch (e) {
		console.error('保存签名失败', e)
		uni.showToast({ title: '签署失败', icon: 'none' })
	}
}

onMounted(async () => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage?.options || {}
	const stored = uni.getStorageSync('orderDetail')

	const code = options.orderCode || stored?.code || stored?.orderCode
	if (!code) {
		if (stored) {
			order.value = stored
			if (stored.students) students.value = stored.students
			enrichCourse()
		}
		return
	}

	order.value = { ...order.value, code }
	if (stored && (stored.code === code || stored.orderCode === code)) {
		order.value = stored
		if (stored.students) students.value = stored.students
	}
	try {
		const detail = await getOrderDetail(code)
		if (detail?.order) {
			order.value = { ...order.value, ...detail.order }
			students.value = detail.students || []
		} else if (detail) {
			order.value = { ...order.value, ...detail }
			students.value = detail.students || []
		}
	} catch (e) {}
	enrichCourse()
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
.status-section.status-completed { background: $primary-gradient; }
.status-section.status-cancelled { background: linear-gradient(135deg, #999999, #CCCCCC); }
.status-section.status-rejected { background: linear-gradient(135deg, #E53935, #EF9A9A); }
.status-section.status-refunding { background: linear-gradient(135deg, #FB8C00, #FFCC80); }
.status-section.status-refunded { background: linear-gradient(135deg, #43A047, #A5D6A7); }
.status-section.status-other { background: linear-gradient(135deg, #90A4AE, #CFD8DC); }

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

.notice-body {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 16rpx 0;
}

.notice-status {
	font-size: $font-base;
}

.notice-status.done {
	color: #43A047;
}

.notice-status.todo {
	color: #02898a;
}

.notice-arrow {
	font-size: 36rpx;
	color: $text-placeholder;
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

.btn-cancel, .btn-pay, .btn-refund {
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

.btn-refund {
	background: linear-gradient(135deg, #E53935, #EF9A9A);
}

.btn-refund .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}
</style>
