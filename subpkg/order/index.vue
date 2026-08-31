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
					:key="item.code || index"
					:title="meta[item.code]?.title || (item.courseName || '研学课程')"
					:date="formatDate(item.create_time)"
					:status="getOrderStatus(item.status)"
					:status-text="getOrderStatusText(item.status)"
					:departure="meta[item.code]?.departure || ''"
					:destination="meta[item.code]?.destination || ''"
					:people="item.num"
					:price="formatPrice((item.discount_price || 0) / 100)"
					:image="getImageUrl(item.course_picture)"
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
import { getCourseDetail } from '@/api/course'
import { getImageUrl, formatDate, formatPrice } from '@/utils/helpers'

const loading = ref(false)
const refreshing = ref(false)
const currentTab = ref(0)
const orderList = ref([])
const meta = ref({})

const tabs = [
	{ label: '全部', value: '' },
	{ label: '待支付', value: 'pending' },
	{ label: '已支付', value: 'completed' },
	{ label: '已取消', value: 'cancelled' },
	{ label: '已退款', value: 'refunding' }
]

const filteredList = computed(() => {
	if (currentTab.value === 0) return orderList.value
	const target = tabs[currentTab.value].value
	return orderList.value.filter(item => getOrderStatus(item.status) === target)
})

const getOrderStatus = (status) => {
	const s = Number(status)
	if (s === 1 || s === 2) return 'pending'
	if (s === 3) return 'completed'
	if (s === 0) return 'cancelled'
	if (s === 4) return 'refunding'
	return 'pending'
}

const getOrderStatusText = (status) => {
	const s = Number(status)
	const map = { 0: '已取消', 1: '待支付', 2: '待支付', 3: '已支付', 4: '已退款', 5: '其他' }
	return map[s] || '待支付'
}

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
			title: detail?.course?.name || item?.course_name || '研学课程',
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
		'退款': 4,
		'已退款': 4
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
.filter-text { font-size: $font-base; color: $text-secondary; }
.filter-item.active .filter-text { color: $primary; font-weight: 600; }
.filter-indicator { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 32rpx; height: 5rpx; background: $primary; border-radius: 3rpx; }
.scroll-content { height: calc(100vh - 80rpx); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-text { font-size: $font-sm; color: $text-placeholder; }
.order-list { padding: 24rpx 32rpx; }
</style>
