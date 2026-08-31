<template>
	<view class="page">
		<view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="nav-content">
				<text class="nav-title">我的行程</text>
			</view>
		</view>
		<view class="nav-placeholder" :style="{ height: (statusBarHeight + 44) + 'px' }"></view>

		<scroll-view class="scroll-content" scroll-y
			:refresher-enabled="true" :refresher-triggered="refreshing"
			@refresherrefresh="onRefresh">
			<view v-show="loading && list.length === 0" class="loading-box">
				<text class="loading-tip">加载中...</text>
			</view>
			<view v-show="!loading && list.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">🗺️</text>
					</view>
					<text class="empty-text">暂无行程</text>
				</view>
			</view>
			<view v-show="!loading && list.length > 0" class="trip-list">
				<view v-for="(item, index) in list" :key="item.courseId || index"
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
							<view class="status-tag">
								<text class="status-text">{{ getStatusText(item.status) }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown } from '@dcloudio/uni-app'
import { getTrips } from '@/api/actions'
import { getCourseDetail, getCoursePictures } from '@/api/course'
import { getImageUrl, formatDate } from '@/utils/helpers'

const statusBarHeight = ref(20)
const refreshing = ref(false)
const list = ref([])
const courseImages = ref({})
const meta = ref({})
const loading = ref(false)

const safeArray = (data) => {
	if (Array.isArray(data)) return data
	if (Array.isArray(data?.items)) return data.items
	if (Array.isArray(data?.data)) return data.data
	return []
}

const getStatusText = (status) => {
	const s = Number(status)
	if (s === 1) return '即将出发'
	if (s === 3) return '已出发'
	return '暂无班期'
}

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
	const sysInfo = uni.getSystemInfoSync()
	statusBarHeight.value = sysInfo.statusBarHeight || 20
	loadData(true)
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.nav-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: $primary-gradient; }
.nav-content { display: flex; align-items: center; justify-content: center; height: 88rpx; }
.nav-title { font-size: $font-xl; font-weight: 700; color: #FFFFFF; }
.nav-placeholder { width: 100%; }
.scroll-content { height: calc(100vh - env(safe-area-inset-bottom)); }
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
.status-text { font-size: $font-xs; color: $success; }
.empty-state { display: flex; flex-direction: column; align-items: center; }
.empty-icon { width: 160rpx; height: 160rpx; border-radius: 50%; background: #F0F8F8; display: flex; align-items: center; justify-content: center; margin-bottom: 32rpx; }
.icon-text { font-size: 72rpx; }
.empty-text { font-size: 28rpx; color: #999999; }
</style>