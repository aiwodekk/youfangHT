<template>
	<view class="page">
		<scroll-view class="scroll-content" scroll-y @scrolltolower="onLoadMore">
			<view v-show="loading && list.length === 0" class="loading-box">
				<text class="loading-tip">加载中...</text>
			</view>
			<view v-show="!loading && list.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">📚</text>
					</view>
					<text class="empty-text">暂无课程</text>
				</view>
			</view>
			<view v-show="!loading && list.length > 0" class="course-list">
				<view class="course-card" v-for="(item, index) in list" :key="item.id || index" @click="goDetail(item)">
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
			<view v-show="list.length > 0 && finished" class="list-end">
				<text class="end-text">— 已经到底了 —</text>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCourses, getCoursePictures } from '@/api/course'
import { getImageUrl } from '@/utils/helpers'

const topicTitle = ref('')
const homeForeign = ref(null)
const list = ref([])
const courseImages = ref({})
const page = ref(1)
const loading = ref(false)
const finished = ref(false)
const colors = ['#02898a', '#6C5CE7', '#0984E3', '#E17055', '#00B894']
const getColor = (i) => colors[i % colors.length]

const safeArray = (data) => {
	if (Array.isArray(data)) return data
	if (Array.isArray(data?.items)) return data.items
	if (Array.isArray(data?.data)) return data.data
	return []
}

const loadData = async () => {
	if (loading.value) return
	loading.value = true
	try {
		const params = { page: page.value, size: 10 }
		if (homeForeign.value !== null && homeForeign.value !== '') params.home_foreign = homeForeign.value
		// if (topicTitle.value) params.topic = topicTitle.value
		const res = await getCourses(params)
		const records = safeArray(res)
		for (const course of records) {
			if (course.id && !courseImages.value[course.id]) {
				getCoursePictures(course.id).then(picRes => {
					const pics = safeArray(picRes)
					if (pics.length > 0) {
						const img = pics[0]
						courseImages.value[course.id] = getImageUrl(typeof img === 'string' ? img : img.url || img.path)
					}
				}).catch(() => {})
			}
		}
		list.value = [...list.value, ...records]
		if (records.length < 10) finished.value = true
		else page.value++
	} catch (e) {
		console.error('加载失败', e)
	} finally {
		loading.value = false
	}
}

const onLoadMore = () => { if (!finished.value && !loading.value) loadData() }
const goDetail = (item) => {
	uni.setStorageSync('currentCourse', item)
	uni.navigateTo({ url: '/subpkg/detail/index' })
}

onMounted(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const opts = currentPage.options || {}
	topicTitle.value = decodeURIComponent(opts.title || opts.topic || '')
	homeForeign.value = opts.home_foreign !== undefined && opts.home_foreign !== '' ? Number(opts.home_foreign) : null
	uni.setNavigationBarTitle({ title: topicTitle.value || '更多研学' })
	loadData()
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.scroll-content { height: calc(100vh - env(safe-area-inset-bottom)); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-tip { font-size: $font-sm; color: $text-placeholder; }
.course-list { padding: 20rpx 32rpx; display: flex; flex-direction: column; gap: 20rpx; }
.course-card { background: #FFFFFF; border-radius: $radius-lg; overflow: hidden; box-shadow: $shadow-sm; }
.course-card:active { transform: scale(0.98); }
.card-cover { position: relative; width: 100%; height: 320rpx; overflow: hidden; }
.cover-image { width: 100%; height: 100%; }
.cover-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
.cover-icon { font-size: 80rpx; opacity: 0.6; }
.card-tag { position: absolute; top: 16rpx; left: 16rpx; padding: 6rpx 20rpx; background: rgba(2, 137, 138, 0.9); border-radius: $radius-full; }
.tag-text { font-size: 22rpx; color: #FFFFFF; }
.card-body { padding: 24rpx; }
.card-title { font-size: $font-md; font-weight: 600; color: $text-primary; display: block; margin-bottom: 8rpx; }
.card-desc { font-size: $font-sm; color: $text-placeholder; display: block; margin-bottom: 16rpx; }
.empty-state { display: flex; flex-direction: column; align-items: center; }
.empty-icon { width: 160rpx; height: 160rpx; border-radius: 50%; background: #F0F8F8; display: flex; align-items: center; justify-content: center; margin-bottom: 32rpx; }
.icon-text { font-size: 72rpx; }
.empty-text { font-size: 28rpx; color: #999999; }
.list-end { padding: 40rpx 0; text-align: center; }
.end-text { font-size: $font-xs; color: $text-placeholder; }
</style>
