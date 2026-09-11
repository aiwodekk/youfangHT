<template>
	<view class="page">
		<scroll-view class="scroll-content" scroll-y
			:refresher-enabled="true" :refresher-triggered="refreshing"
			@refresherrefresh="onRefresh" @scrolltolower="onLoadMore">
			<view v-show="loading && list.length === 0" class="loading-box">
				<text class="loading-tip">加载中...</text>
			</view>
			<view v-show="!loading && list.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">📰</text>
					</view>
					<text class="empty-text">暂无资讯</text>
				</view>
			</view>
			<view v-show="!loading && list.length > 0" class="news-list">
				<view v-for="(item, index) in list" :key="item.id || index"
					class="news-item" @click="goDetail(item)">
					<view class="news-info">
						<text class="news-title">{{ item.title }}</text>
						<!-- <text class="news-desc">{{ item.content }}</text>
						<view class="news-meta">
							<text class="news-date">{{ item.publish_time }}</text>
						</view> -->
					</view>
					<view class="news-cover">
						<image v-if="item.cover_url" class="cover-image"
							:src="getImageUrl(item.cover_url)" mode="aspectFill" />
					</view>
				</view>
			</view>
			<view v-if="list.length > 0 && finished" class="list-end">
				<text class="end-text">— 已经到底了 —</text>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { getInformation } from '@/api/news'
import { getImageUrl } from '@/utils/helpers'

const refreshing = ref(false)
const list = ref([])
const page = ref(1)
const loading = ref(false)
const finished = ref(false)

const safeArray = (data) => {
	if (Array.isArray(data)) return data
	if (Array.isArray(data?.items)) return data.items
	if (Array.isArray(data?.data)) return data.data
	return []
}

const loadData = async (isRefresh = false) => {
	if (loading.value) return
	loading.value = true
	if (isRefresh) { page.value = 1; finished.value = false }

	try {
		const res = await getInformation({ page: page.value, size: 10 })
		const records = safeArray(res)
		list.value = isRefresh ? records : [...list.value, ...records]
		if (records.length < 10) finished.value = true
		else page.value++
	} catch (e) {
		console.error('加载资讯失败', e)
	} finally {
		loading.value = false
		refreshing.value = false
	}
}

const onRefresh = () => { refreshing.value = true; loadData(true) }
const onLoadMore = () => { if (!finished.value && !loading.value) loadData() }
const goDetail = (item) => {
	// uni.setStorageSync('currentNews', item)
	uni.navigateTo({ url: '/subpkg/news-detail/index?src='+ item.content })
}

onPullDown(() => onRefresh())

onMounted(() => {
	loadData(true)
})

onShareAppMessage(() => {
	return {
		title: '有方青少社会实践',
		path: '/pages/news/index',
		imageUrl: list.value[0]?.cover_url ? getImageUrl(list.value[0].cover_url) : ''
	}
})

onShareTimeline(() => {
	return { title: '有方青少社会实践' }
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.scroll-content { height: calc(100vh - env(safe-area-inset-bottom)); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-tip { font-size: $font-sm; color: $text-placeholder; }
.news-list { padding: 20rpx 32rpx; }
.news-item { display: flex; background: #FFFFFF; border-radius: $radius-lg; padding: 24rpx; margin-bottom: 16rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.news-info { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.news-title { font-size: $font-lg; font-weight: 600; color: $text-primary; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }
.news-desc { font-size: $font-sm; color: $text-secondary; margin-top: 12rpx; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }
.news-meta { display: flex; align-items: center; margin-top: 16rpx; }
.news-date { font-size: $font-xs; color: $text-placeholder; }
.news-cover { width: 220rpx; height: 160rpx; border-radius: $radius-md; overflow: hidden; margin-left: 24rpx; flex-shrink: 0; }
.cover-image { width: 100%; height: 100%; }
.list-end { padding: 40rpx 0; text-align: center; }
.end-text { font-size: $font-xs; color: $text-placeholder; }
.empty-state { display: flex; flex-direction: column; align-items: center; }
.empty-icon { width: 160rpx; height: 160rpx; border-radius: 50%; background: #F0F8F8; display: flex; align-items: center; justify-content: center; margin-bottom: 32rpx; }
.icon-text { font-size: 72rpx; }
.empty-text { font-size: 32rpx; color: #999999; }
</style>
