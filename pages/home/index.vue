<template>
	<view class="page">
		<scroll-view class="scroll-content" scroll-y
			:refresher-enabled="true" :refresher-triggered="refreshing"
			@refresherrefresh="onRefresh" @scrolltolower="onLoadMore">
			<!-- 搜索栏 -->
			<view class="page-search" @click="goSearch">
				<image class="search-icon" src="/static/icons/搜索.png" />
				<text class="search-placeholder">搜索课程</text>
			</view>

			<!-- 轮播 -->
			<view class="carousel-section">
				<swiper class="carousel" :indicator-dots="true"
					indicator-color="rgba(255,255,255,0.4)" indicator-active-color="#FFFFFF"
					:autoplay="true" :interval="4000" :duration="500" :circular="true">
					<swiper-item v-for="(item, index) in carouselList" :key="index">
						<view class="carousel-item" @click="goCarouselDetail(item)">
							<image class="carousel-image" :src="item.image" mode="aspectFill" />
							<view v-if="item.name" class="carousel-mask">
								<text class="carousel-name">{{ item.name }}</text>
								<text class="carousel-tip">点击查看详情 ›</text>
							</view>
						</view>
					</swiper-item>
				</swiper>
			</view>

			<!-- 分类 -->
			<view class="category-section">
				<view class="category-grid">
					<view class="category-item" @click="goMore('国内', 0)">
						<view class="category-icon" >
							<image class="icon-emoji" src="/static/icons/天坛.png" />
						</view>
						<text class="category-name">境内活动</text>
					</view>
					<view class="category-item" @click="goMore('国际', 1)">
						<view class="category-icon" >
							<image class="icon-emoji" src="/static/icons/比萨斜塔.png" />
						</view>
						<text class="category-name">海外活动</text>
					</view>
					<!-- <view class="category-item" @click="goMore('冬令营')">
						<view class="category-icon" style="background: linear-gradient(135deg, #0984E3, #74B9FF)">
							<text class="icon-emoji">❄️</text>
						</view>
						<text class="category-name">冬令营</text>
					</view>
					<view class="category-item" @click="goMore('夏令营')">
						<view class="category-icon" style="background: linear-gradient(135deg, #FDCB6E, #F39C12)">
							<text class="icon-emoji">☀️</text>
						</view>
						<text class="category-name">夏令营</text>
					</view> -->
				</view>
			</view>

			<!-- 热门推荐 -->
			<view class="section">
				<view class="section-header">
					<text class="section-title">热门推荐</text>
					<view class="section-more" @click="goMore()">
						<text class="more-text">更多</text>
						<text class="more-arrow">›</text>
					</view>
				</view>

				<view v-show="loading && courseList.length === 0" class="section-loading">
					<text class="loading-tip">加载中...</text>
				</view>
				<view v-show="!loading && courseList.length === 0" class="section-empty">
					<view class="empty-box">
						<text class="empty-icon">📚</text>
						<text class="empty-text">暂无课程</text>
					</view>
				</view>
				<view v-show="!loading && courseList.length > 0" class="course-list">
					<view class="course-card" v-for="(item, index) in courseList" :key="item.id || index" @click="goDetail(item)">
						<view class="card-cover" :style="{ backgroundColor: getColor(index) }">
							<image v-if="courseImages[item.id]" class="cover-image" :src="courseImages[item.id]" mode="aspectFill" />
							<view v-else class="cover-placeholder">
								<text class="cover-icon">📚</text>
							</view>
							<view v-if="item.topic || item.position" class="card-tag">
								<text class="tag-text">{{ item.topic || item.position }}</text>
							</view>
						</view>
						<view class="card-body">
							<text class="card-title text-ellipsis">{{ item.name }}</text>
							<text class="card-desc text-ellipsis">{{ item.topic || item.position }}</text>
						</view>
					</view>
				</view>
				<view v-show="courseList.length > 0 && finished" class="list-end">
					<text class="end-text">— 已经到底了 —</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { getCarousel, getCommentedCourses, getCoursePictures } from '@/api/course'
import { getImageUrl } from '@/utils/helpers'

const refreshing = ref(false)
const carouselList = ref([])
const courseList = ref([])
const courseImages = ref({})
const page = ref(1)
const loading = ref(false)
const finished = ref(false)
const colors = ['#02898a', '#6C5CE7', '#0984E3', '#E17055', '#00B894', '#FDCB6E', '#E84393']
const getColor = (i) => colors[i % colors.length]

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
		const [carouselRes, courseRes] = await Promise.all([
			page.value === 1 ? getCarousel().catch(() => null) : Promise.resolve(null),
			getCommentedCourses({ page: page.value, size: 10 })
		])
		console.log(courseRes);
		
		const carouselItems = safeArray(carouselRes)
		if (carouselItems.length > 0) {
			carouselList.value = carouselItems.map(item => {
				if (typeof item === 'string') return { image: getImageUrl(item) }
				const img = item?.picture || item?.url || item?.path
				return {
					id: item?.course_id || item?.courseId || item?.id,
					name: item?.name || '',
					image: typeof img === 'string' ? getImageUrl(img) : ''
				}
			}).filter(i => i.image)
		}

		const records = safeArray(courseRes)
		console.log(records);
		
		for (const course of records) {
			if (course.id && !courseImages.value[course.id]) {
				getCoursePictures(course.id).then(res => {
					const pics = safeArray(res)
					if (pics.length > 0) {
						const img = pics[0]
						courseImages.value[course.id] = getImageUrl(typeof img === 'string' ? img : img.url || img.path)
					}
				}).catch(() => {})
			}
		}

		courseList.value = isRefresh ? records : [...courseList.value, ...records]
		console.log(courseList.value);
		
		if (records.length < 10) finished.value = true
		else page.value++
	} catch (e) {
		console.error('加载失败', e)
	} finally {
		loading.value = false
		refreshing.value = false
	}
}

const onRefresh = () => { refreshing.value = true; loadData(true) }
const onLoadMore = () => { if (!finished.value && !loading.value) loadData() }
const goSearch = () => uni.navigateTo({ url: '/subpkg/search/index' })
const goMore = (title, homeForeign) => {
	const params = []
	if (title) params.push(`title=${encodeURIComponent(title)}`)
	if (homeForeign !== undefined) params.push(`home_foreign=${homeForeign}`)
	const query = params.length ? `?${params.join('&')}` : ''
	uni.navigateTo({ url: '/subpkg/more/index' + query })
}
const goDetail = (item) => {
	uni.setStorageSync('currentCourse', item)
	uni.navigateTo({ url: '/subpkg/detail/index' })
}
const goCarouselDetail = (item) => {
	if (!item?.id) return
	uni.setStorageSync('currentCourse', { id: item.id, name: item.name })
	uni.navigateTo({ url: '/subpkg/detail/index' })
}

onPullDown(() => onRefresh())

onMounted(() => {
	loadData(true)
})

onShareAppMessage(() => {
	return {
		title: '有方青少研学旅行',
		path: '/pages/home/index',
		imageUrl: carouselList.value[0]?.image || ''
	}
})

onShareTimeline(() => {
	return { title: '有方青少研学旅行' }
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.page-search { display: flex; align-items: center; height: 72rpx; background: #FFFFFF; border-radius: 36rpx; margin: 20rpx 32rpx 0; padding: 0 24rpx; box-shadow: $shadow-sm; }
.search-icon { width: 60rpx; height: 60rpx; margin-right: 12rpx; }
.search-placeholder { font-size: 28rpx; color: #999999; }
.scroll-content { height: calc(100vh - env(safe-area-inset-bottom)); }
.carousel-section { padding: 20rpx 32rpx 0; }
.carousel { height: 320rpx; border-radius: $radius-lg; overflow: hidden; }
.carousel-item { width: 100%; height: 100%; position: relative; }
.carousel-image { width: 100%; height: 100%; }
.carousel-mask { position: absolute; left: 0; right: 0; bottom: 0; padding: 40rpx 24rpx 20rpx; background: linear-gradient(transparent, rgba(0,0,0,0.65)); }
.carousel-name { display: block; font-size: $font-md; font-weight: 600; color: #FFFFFF; margin-bottom: 6rpx; }
.carousel-tip { font-size: 24rpx; color: rgba(255,255,255,0.85); }
.category-section { padding: 32rpx; }
.category-grid { display: flex; justify-content: space-between; gap: 24rpx; }
.category-item { flex: 1; display: flex; align-items: center; background: #FFFFFF; border-radius: $radius-lg; padding: 24rpx; box-shadow: $shadow-sm; }
.category-icon { width: 110rpx; height: 110rpx; border-radius: $radius-md; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; flex-shrink: 0; }
.icon-emoji { width: 110rpx; height: 110rpx; }
.category-name { flex: 1; font-size: $font-base; color: $text-primary; font-weight: 600; }
.section { padding: 0 32rpx 32rpx; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24rpx; }
.section-title { font-size: $font-lg; font-weight: 700; color: $text-primary; }
.section-more { display: flex; align-items: center; }
.more-text { font-size: $font-sm; color: $text-placeholder; }
.more-arrow { font-size: $font-lg; color: $text-placeholder; margin-left: 4rpx; }
.section-loading, .section-empty { padding: 60rpx 0; }
.loading-tip { font-size: $font-sm; color: $text-placeholder; }
.course-list { display: flex; flex-direction: column; gap: 20rpx; }
.course-card { background: #FFFFFF; border-radius: $radius-lg; overflow: hidden; box-shadow: $shadow-sm; }
.course-card:active { transform: scale(0.98); }
.card-cover { position: relative; width: 100%; height: 320rpx; overflow: hidden; }
.cover-image { width: 100%; height: 100%; }
.cover-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
.cover-icon { font-size: 80rpx; opacity: 0.6; }
.card-tag { position: absolute; top: 16rpx; left: 16rpx; padding: 6rpx 20rpx; background: rgba(2, 137, 138, 0.9); border-radius: $radius-full; }
.tag-text { font-size: 24rpx; color: #FFFFFF; }
.card-body { padding: 24rpx; }
.card-title { font-size: $font-md; font-weight: 600; color: $text-primary; display: block; margin-bottom: 8rpx; }
.card-desc { font-size: $font-sm; color: $text-placeholder; display: block; margin-bottom: 16rpx; }
.empty-box { display: flex; flex-direction: column; align-items: center; }
.empty-icon { font-size: 72rpx; margin-bottom: 16rpx; }
.empty-text { font-size: $font-sm; color: $text-placeholder; }
.list-end { padding: 40rpx 0; text-align: center; }
.end-text { font-size: $font-xs; color: $text-placeholder; }
</style>
