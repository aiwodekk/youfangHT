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
			<view v-if="loading" class="loading-box">
				<text class="loading-text">加载中...</text>
			</view>

			<view v-else-if="filteredList.length === 0" class="empty-box">
				<EmptyState icon="📋" text="暂无订单" show-action action-text="去逛逛" @action="goHome" />
			</view>

			<view v-else class="order-list">
				<OrderCard
					v-for="(item, index) in filteredList"
					:key="item.orderCode || index"
					:title="item.courseName || '研学课程'"
					:date="item.createTime"
					:status="getOrderStatus(item.status)"
					:status-text="getOrderStatusText(item.status)"
					:departure="item.departureLocation"
					:destination="item.position"
					:people="item.quantity"
					:price="item.totalPrice || item.amount"
					:show-price="true"
					@click="goDetail(item)"
				/>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown } from '@dcloudio/uni-app'
import { getOrders } from '@/api/order'

const loading = ref(false)
const refreshing = ref(false)
const currentTab = ref(0)
const orderList = ref([])

const tabs = [
	{ label: '全部', value: '' },
	{ label: '待支付', value: 'pending' },
	{ label: '已支付', value: 'paid' },
	{ label: '已取消', value: 'cancelled' },
	{ label: '已退款', value: 'refund' }
]

const filteredList = computed(() => {
	if (currentTab.value === 0) return orderList.value
	const target = tabs[currentTab.value].value
	return orderList.value.filter(item => getOrderStatus(item.status) === target)
})

const getOrderStatus = (status) => {
	const s = Number(status)
	if (s === 1 || s === 2) return 'pending'
	if (s === 3) return 'paid'
	if (s === 0 || s === 8) return 'cancelled'
	if (s === 4 || s === 5 || s === 6 || s === 7) return 'refund'
	return 'pending'
}

const getOrderStatusText = (status) => {
	const s = Number(status)
	const map = { 0: '已取消', 8: '已取消', 1: '待支付', 2: '待支付', 3: '已支付', 4: '已退款', 5: '待退款', 6: '已退款', 7: '已拒绝' }
	return map[s] || '待支付'
}

const loadData = async () => {
	if (loading.value) return
	loading.value = true
	try {
		const mobile = uni.getStorageSync('userInfo')?.mobile
		const res = await getOrders({ mobile, page: 1, size: 50 })
		orderList.value = Array.isArray(res) ? res
			: Array.isArray(res?.data) ? res.data
			: Array.isArray(res?.records) ? res.records
			: Array.isArray(res?.list) ? res.list : []
	} catch (e) {
		console.error('加载订单失败', e)
	} finally {
		loading.value = false
		refreshing.value = false
	}
}

const switchTab = (index) => { currentTab.value = index }
const onRefresh = () => { refreshing.value = true; loadData() }
const goDetail = (item) => {
	uni.setStorageSync('orderDetail', item)
	uni.navigateTo({ url: '/subpkg/order-detail/index' })
}
const goHome = () => { uni.switchTab({ url: '/pages/home/index' }) }

onPullDown(() => { loadData().then(() => uni.stopPullDownRefresh()) })

onMounted(() => loadData())
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.filter-bar { display: flex; background: #FFFFFF; padding: 0 24rpx; box-shadow: $shadow-sm; }
.filter-item { position: relative; padding: 24rpx 20rpx; flex-shrink: 0; }
.filter-text { font-size: $font-base; color: $text-secondary; }
.filter-item.active .filter-text { color: $primary; font-weight: 600; }
.filter-indicator { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 32rpx; height: 5rpx; background: $primary; border-radius: 3rpx; }
.scroll-content { height: calc(100vh - 80rpx); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-text { font-size: $font-sm; color: $text-placeholder; }
.order-list { padding: 24rpx 32rpx; }
</style>
