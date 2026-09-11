<template>
	<view class="page">
		<view class="filter-tabs">
			<view
				v-for="(tab, index) in tabs"
				:key="index"
				class="filter-tab"
				:class="{ active: activeTab === index }"
				@click="activeTab = index"
			>
				<text class="tab-text">{{ tab.label }}</text>
				<view v-if="activeTab === index" class="tab-bar"></view>
			</view>
		</view>
		<scroll-view class="scroll-content" scroll-y
			:refresher-enabled="true" :refresher-triggered="refreshing"
			@refresherrefresh="onRefresh">
			<view v-show="loading && list.length === 0" class="loading-box">
				<text class="loading-tip">加载中...</text>
			</view>
			<view v-show="!loading && filteredList.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">🗺️</text>
					</view>
					<text class="empty-text">暂无行程</text>
				</view>
			</view>
			<view v-show="!loading && filteredList.length > 0" class="trip-list">
				<view v-for="(item, index) in filteredList" :key="item.courseId || index"
					class="trip-card" @click="goDetail(item)">
					<view class="trip-image-wrap">
						<image v-if="courseImages[item.courseId]" class="trip-image" :src="courseImages[item.courseId]" mode="aspectFill" />
					</view>
					<view class="trip-info">
						<text class="trip-name">{{ item.name }}</text>
						<view class="trip-meta">
							<text class="trip-date">{{ item.departureTime ? formatDate(item.departureTime) : '待定' }}</text>
							<text v-if="meta[item.courseId]?.departure" class="trip-location">{{ meta[item.courseId].departure }}</text>
						</view>
						<view class="trip-status">
							<view class="status-tag" :class="getStatusClass(item)">
								<text class="status-text">{{ getStatusText(item) }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { getTrips } from '@/api/actions'
import { getCourseDetail, getCoursePictures } from '@/api/course'
import { getImageUrl, formatDate } from '@/utils/helpers'

const refreshing = ref(false)
const list = ref([])
const courseImages = ref({})
const meta = ref({})
const loading = ref(false)
const activeTab = ref(0)
const tabs = [
	{ label: '未开始', key: 'upcoming' },
	{ label: '进行中', key: 'ongoing' },
	{ label: '已结束', key: 'finished' }
]

const safeArray = (data) => {
	if (Array.isArray(data)) return data
	if (Array.isArray(data?.items)) return data.items
	if (Array.isArray(data?.data)) return data.data
	return []
}

const getTripStatus = (item) => {
	const status = Number(item.status)
	if (status === 1) return 'upcoming'
	if (status === 3) return 'ongoing'
	if (status === 2) return 'finished'
	return 'upcoming'
}

const getStatusText = (item) => {
	const s = getTripStatus(item)
	if (s === 'upcoming') return '未开始'
	if (s === 'ongoing') return '进行中'
	if (s === 'finished') return '已结束'
	return '暂无班期'
}

const getStatusClass = (item) => {
	const status = getTripStatus(item)
	if (status === 'finished') return 'status-finished'
	if (status === 'ongoing') return 'status-ongoing'
	return 'status-upcoming'
}

const filteredList = computed(() => {
	const key = tabs[activeTab.value]?.key
	if (!key) return list.value
	return list.value.filter(item => getTripStatus(item) === key)
})

const enrichTrip = async (item) => {
	const cid = item.courseId
	if (!cid || meta.value[cid]) return
	try {
		const detail = await getCourseDetail(cid)
		meta.value[cid] = {
			departure: detail?.rules?.[0]?.departure_location || ''
		}
	} catch (e) {}
}

const loadData = async (isRefresh = false) => {
	if (loading.value) return
	loading.value = true
	refreshing.value = isRefresh

	try {
		const res = await getTrips()
		const records = safeArray(res)
		for (const trip of records) {
			const cid = trip.courseId || trip.id
			if (cid) {
				enrichTrip(trip)
				if (!courseImages.value[cid]) {
					getCoursePictures(cid).then(picRes => {
						const pics = safeArray(picRes)
						if (pics.length > 0) {
							const img = pics[0]
							courseImages.value[cid] = getImageUrl(typeof img === 'string' ? img : img.url || img.path)
						}
					}).catch(() => {})
				}
			}
		}
		list.value = records
	} catch (e) {
		console.error('加载行程失败', e)
	} finally {
		loading.value = false
		refreshing.value = false
	}
}

const onRefresh = () => loadData(true)
const goDetail = (item) => {
	uni.setStorageSync('currentCourse', { ...item, id: item.courseId })
	uni.navigateTo({ url: '/subpkg/detail/index' })
}

onPullDown(() => onRefresh())

onMounted(() => {
	loadData(true)
})

onShareAppMessage(() => {
	const first = filteredList.value[0]
	const cid = first?.courseId
	return {
		title: '有方青少社会实践',
		path: '/pages/trip/index',
		imageUrl: cid && courseImages.value[cid] ? courseImages.value[cid] : ''
	}
})

onShareTimeline(() => {
	return { title: '有方青少社会实践' }
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.filter-tabs { display: flex; background: #FFFFFF; padding: 0 32rpx; height: 88rpx; border-bottom: 1rpx solid $border-light; }
.filter-tab { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; }
.tab-text { font-size: $font-base; color: $text-secondary; }
.filter-tab.active .tab-text { color: $primary; font-weight: 600; }
.tab-bar { width: 40rpx; height: 6rpx; border-radius: 3rpx; background: $primary; margin-top: 8rpx; }
.scroll-content { height: calc(100vh - 88rpx - env(safe-area-inset-bottom)); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-tip { font-size: $font-sm; color: $text-placeholder; }
.trip-list { padding: 20rpx 32rpx; }
.trip-card { background: #FFFFFF; border-radius: $radius-lg; overflow: hidden; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.trip-image-wrap { width: 100%; height: 300rpx; background: $bg-card; }
.trip-image { width: 100%; height: 100%; }
.trip-info { padding: 24rpx; }
.trip-name { font-size: $font-lg; font-weight: 600; color: $text-primary; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.trip-meta { display: flex; gap: 20rpx; margin-top: 12rpx; }
.trip-date, .trip-location { font-size: $font-sm; color: $text-secondary; }
.trip-status { margin-top: 16rpx; }
.status-tag { display: inline-flex; padding: 6rpx 20rpx; border-radius: 20rpx; background: rgba($success, 0.1); }
.status-text { font-size: $font-xs; }
.status-upcoming { background: rgba($primary, 0.1); }
.status-upcoming .status-text { color: $primary; }
.status-ongoing { background: rgba($warning, 0.1); }
.status-ongoing .status-text { color: $warning; }
.status-finished { background: rgba($text-placeholder, 0.1); }
.status-finished .status-text { color: $text-placeholder; }
.empty-state { display: flex; flex-direction: column; align-items: center; }
.empty-icon { width: 160rpx; height: 160rpx; border-radius: 50%; background: #F0F8F8; display: flex; align-items: center; justify-content: center; margin-bottom: 32rpx; }
.icon-text { font-size: 72rpx; }
.empty-text { font-size: 32rpx; color: #999999; }
</style>