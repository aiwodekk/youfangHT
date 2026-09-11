<template>
	<view class="page">
		<!-- Tab筛选 -->
		<view class="filter-bar">
			<view
				v-for="(tab, index) in tabs"
				:key="index"
				class="filter-item"
				:class="{ active: currentTab === index }"
				@click="switchTab(index)"
			>
				<text class="filter-text">{{ tab.label }}</text>
				<view v-if="currentTab === index" class="filter-indicator"></view>
			</view>
		</view>

		<!-- 订单列表 -->
		<scroll-view
			class="scroll-content"
			scroll-y
			:refresher-enabled="true"
			:refresher-triggered="refreshing"
			@refresherrefresh="onRefresh"
		>
			<view v-show="loading" class="loading-box">
				<text class="loading-text">加载中...</text>
			</view>

			<view v-show="!loading && filteredList.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">📋</text>
					</view>
					<text class="empty-text">暂无订单</text>
					<view class="empty-action" @click="goHome">
						<text class="action-text">去逛逛</text>
					</view>
				</view>
			</view>

			<view v-show="!loading && filteredList.length > 0" class="order-list">
				<view class="order-card" v-for="(item, index) in filteredList" :key="item.code || index" @click="goDetail(item)">
					<view class="card-header">
						<text class="order-date">{{ formatDate(item.create_time) }}</text>
						<view class="status-badge" :class="orderStatusClass(getOrderStatus(item.status))">
							<text class="status-text">{{ getOrderStatusText(item.status) }}</text>
						</view>
					</view>
					<view class="card-body">
						<view class="order-cover">
							<image v-if="getImageUrl(item.course_picture)" class="cover-img" :src="getImageUrl(item.course_picture)" mode="aspectFill" />
						</view>
						<view class="order-info">
							<text class="order-title text-ellipsis">{{ meta[item.code]?.title || (item.courseName || '活动课程') }}</text>
							<view class="info-row">
								<text class="info-label">出发地</text>
								<text class="info-value">{{ meta[item.code]?.departure || '' }}</text>
							</view>
							<view class="info-row">
								<text class="info-label">目的地</text>
								<text class="info-value">{{ meta[item.code]?.destination || '' }}</text>
							</view>
							<view class="info-row">
								<text class="info-label">人数</text>
								<text class="info-value">{{ item.num }}人</text>
							</view>
						</view>
					</view>
					<view class="card-footer">
						<text class="footer-label">订单金额</text>
						<view class="footer-price">
							<text class="price-symbol">¥</text>
							<text class="price-value">{{ formatPrice((item.discount_price || 0)) }}</text>
						</view>
					</view>
					<view v-if="getOrderStatus(item.status) === 'completed'" class="card-actions">
						<view class="btn-refund" @tap.stop="handleRefund(item)">
							<text class="btn-refund-text">申请退款</text>
						</view>
					</view>
					<view class="card-notice">
						<text class="notice-label">行前告知书</text>
						<view v-if="item.signature_url" class="notice-tag done" @tap.stop="openNotice(item)">
							<text class="notice-tag-text">已签署</text>
						</view>
						<view v-else class="notice-tag todo" @tap.stop="openNotice(item)">
							<text class="notice-tag-text">查看/签署</text>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<NoticeSign v-model="showNoticeSign" @confirm="handleSigned" />
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown } from '@dcloudio/uni-app'
import { getOrders } from '@/api/order'
import { saveOrderSignature } from '@/api/order'
import { requestRefund } from '@/api/payment'
import { getCourseDetail } from '@/api/course'
import { getImageUrl, formatDate, formatPrice } from '@/utils/helpers'
import NoticeSign from '@/components/NoticeSign.vue'

const loading = ref(false)
const refreshing = ref(false)
const currentTab = ref(0)
const orderList = ref([])
const meta = ref({})
const showNoticeSign = ref(false)
const currentOrder = ref(null)

const tabs = [
 	{ label: '全部', value: '' },
 	{ label: '待支付', value: 'pending' },
 	{ label: '已支付', value: 'completed' },
 	{ label: '已取消', value: 'cancelled' },
 	// { label: '商家拒绝', value: 'rejected' },
 	{ label: '待退款', value: 'refunding' },
 	{ label: '已退款', value: 'refunded' }
 ]

const filteredList = computed(() => {
	if (currentTab.value === 0) return orderList.value
	const target = tabs[currentTab.value].value
	return orderList.value.filter(item => getOrderStatus(item.status) === target)
})

const getOrderStatus = (status) => {
 	const s = Number(status)
 	if (s === 2) return 'pending'
 	if (s === 3) return 'completed'
 	if (s === 0) return 'cancelled'
 	if (s === 1) return 'rejected'
 	if (s === 4) return 'refunding'
 	if (s === 6) return 'refunded'
 	return 'pending'
 }

const getOrderStatusText = (status) => {
 	const s = Number(status)
 	const map = { 0: '已取消', 1: '商家拒绝', 2: '待支付', 3: '已支付', 4: '待退款', 5: '其他', 6: '已退款' }
 	return map[s] || '待支付'
 }

const statusClassMap = { pending: 'status-pending', ongoing: 'status-ongoing', completed: 'status-completed', cancelled: 'status-cancelled', rejected: 'status-rejected', refunding: 'status-refunding', refunded: 'status-refunded' }
const orderStatusClass = (status) => statusClassMap[status] || 'status-pending'

const courseCache = {}
const enrichOrder = async (item) => {
	const cid = item.course_id
	if (courseCache[cid]) {
		meta.value[item.code] = courseCache[cid]
		return
	}
	try {
		const detail = await getCourseDetail(cid)
		const info = {
			title: detail?.course?.name || item?.course_name || '活动课程',
			departure: detail?.rules?.[0]?.departure_location || '',
			destination: detail?.course?.position || ''
		}
		courseCache[cid] = info
		meta.value[item.code] = info
	} catch (e) {}
}

const toOrderList = (res) => {
	if (Array.isArray(res)) return res
	if (Array.isArray(res?.records)) return res.records
	if (Array.isArray(res?.list)) return res.list
	if (Array.isArray(res?.data)) return res.data
	return []
}

const loadData = async () => {
	if (loading.value) return
	loading.value = true
	refreshing.value = false
	try {
		const res = await getOrders({ page: 1, size: 50 })
		orderList.value = toOrderList(res)
		for (const item of orderList.value) {
			enrichOrder(item)
		}
	} catch (e) {
		console.error('加载订单失败', e)
	} finally {
		loading.value = false
	}
}

const switchTab = (index) => {
	currentTab.value = index
	refreshList()
}

const refreshList = () => {
	orderList.value = []
	loadData()
}

const onRefresh = () => {
	refreshing.value = true
	loadData()
}

const goDetail = (item) => {
	uni.setStorageSync('orderDetail', item)
	uni.navigateTo({ url: '/subpkg/order-detail/index' })
}

const openNotice = (item) => {
	currentOrder.value = item
	showNoticeSign.value = true
}

const handleRefund = (item) => {
	uni.showModal({
		title: '提示',
		content: '确定对该订单申请退款吗？审核通过后金额将原路退回。',
		success: async (res) => {
			if (!res.confirm) return
			try {
				await requestRefund({ code: item.code })
				uni.showToast({ title: '退款申请已提交', icon: 'none' })
				item.status = 4
				loadData()
			} catch (e) {
				console.error('申请退款失败', e)
				uni.showToast({ title: '申请失败', icon: 'none' })
			}
		}
	})
}

const handleSigned = async (signatureUrl) => {
	const item = currentOrder.value
	if (!item) return
	try {
		await saveOrderSignature(item.code, signatureUrl)
		item.signature_url = signatureUrl
		uni.showToast({ title: '签署成功', icon: 'success' })
	} catch (e) {
		console.error('保存签名失败', e)
		uni.showToast({ title: '签署失败', icon: 'none' })
	}
}

const goHome = () => {
	uni.switchTab({ url: '/pages/home/index' })
}

const preselectTab = (tab) => {
 	if (!tab) return
 	const map = {
 		'未付款': 1,
 		'待支付': 1,
 		'已付款': 2,
 		'已支付': 2,
 		'已取消': 3,
 		'商家拒绝': 4,
 		'待退款': 5,
 		'已退款': 6
 	}
 	if (map[tab] != null) currentTab.value = map[tab]
 }

onPullDown(() => {
	loadData().then(() => uni.stopPullDownRefresh())
})

onMounted(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	preselectTab(currentPage?.options?.tab)
	loadData()
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.filter-bar { display: flex; background: #FFFFFF; padding: 0 24rpx; box-shadow: $shadow-sm; }
.filter-item { position: relative; padding: 24rpx 20rpx; flex-shrink: 0; }
.filter-text { font-size: 30rpx; color: $text-secondary; }
.filter-item.active .filter-text { color: $primary; font-weight: 600; }
.filter-indicator { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 32rpx; height: 5rpx; background: $primary; border-radius: 3rpx; }
.scroll-content { height: calc(100vh - 80rpx); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-text { font-size: $font-sm; color: $text-placeholder; }
.order-list { padding: 24rpx 32rpx; }
.order-card { background: #FFFFFF; border-radius: $radius-lg; padding: 28rpx; margin-bottom: 20rpx; box-shadow: $shadow-sm; }
.card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20rpx; }
.order-date { font-size: $font-sm; color: $text-placeholder; }
.status-badge { padding: 6rpx 20rpx; border-radius: $radius-full; }
.status-text { font-size: $font-xs; font-weight: 500; }
.status-pending { background: #FFF3E0; }
.status-pending .status-text { color: #F57C00; }
.status-ongoing { background: #E8F5E9; }
.status-ongoing .status-text { color: #43A047; }
.status-completed { background: #F0F0F0; }
.status-completed .status-text { color: #999999; }
.status-cancelled { background: #FBE9E7; }
.status-cancelled .status-text { color: #E53935; }
.status-rejected { background: #FBE9E7; }
.status-rejected .status-text { color: #E53935; }
.status-refunding { background: #FFF3E0; }
.status-refunding .status-text { color: #FB8C00; }
.status-refunded { background: #E8F5E9; }
.status-refunded .status-text { color: #43A047; }
.card-body { display: flex; }
.order-cover { width: 160rpx; height: 120rpx; border-radius: $radius-md; overflow: hidden; flex-shrink: 0; background: #02898a; }
.cover-img { width: 100%; height: 100%; }
.order-info { flex: 1; min-width: 0; margin-left: 24rpx; }
.order-title { font-size: $font-md; font-weight: 600; color: $text-primary; display: block; margin-bottom: 12rpx; }
.info-row { display: flex; align-items: center; margin-bottom: 6rpx; }
.info-label { font-size: $font-xs; color: $text-placeholder; width: 80rpx; }
.info-value { font-size: $font-sm; color: $text-secondary; }
.card-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 20rpx; padding-top: 20rpx; border-top: 1rpx solid $border-light; }
.footer-label { font-size: $font-sm; color: $text-placeholder; }
.footer-price { display: flex; align-items: baseline; }
.price-symbol { font-size: $font-sm; color: $price-color; font-weight: 600; }
.price-value { font-size: $font-lg; color: $price-color; font-weight: 700; }
.card-actions { display: flex; justify-content: flex-end; margin-top: 20rpx; padding-top: 20rpx; border-top: 1rpx solid $border-light; }
.btn-refund { padding: 12rpx 40rpx; border-radius: $radius-full; background: #FFF5F0; }
.btn-refund-text { font-size: $font-sm; color: $price-color; }
.card-notice { display: flex; align-items: center; justify-content: space-between; margin-top: 20rpx; padding-top: 20rpx; border-top: 1rpx solid $border-light; }
.notice-label { font-size: $font-sm; color: $text-placeholder; }
.notice-tag { padding: 8rpx 24rpx; border-radius: $radius-full; }
.notice-tag.done { background: #E8F5E9; }
.notice-tag.done .notice-tag-text { font-size: $font-xs; color: #43A047; }
.notice-tag.todo { background: #FFF8E1; }
.notice-tag.todo .notice-tag-text { font-size: $font-xs; color: #F57C00; }
.empty-state { display: flex; flex-direction: column; align-items: center; }
.empty-icon { width: 160rpx; height: 160rpx; border-radius: 50%; background: #F0F8F8; display: flex; align-items: center; justify-content: center; margin-bottom: 32rpx; }
.icon-text { font-size: 72rpx; }
.empty-text { font-size: 32rpx; color: #999999; margin-bottom: 32rpx; }
.empty-action { padding: 16rpx 48rpx; background: #02898a; border-radius: 40rpx; }
.action-text { font-size: 32rpx; color: #FFFFFF; }
</style>
