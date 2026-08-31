<template>
	<view class="page">
		<view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="nav-content">
				<view class="nav-back" @click="goBack">‹</view>
				<text class="nav-title">{{ keyword }}</text>
			</view>
		</view>
		<view class="nav-placeholder" :style="{ height: (statusBarHeight + 44) + 'px' }"></view>

		<scroll-view class="scroll-content" scroll-y @scrolltolower="onLoadMore">
			<view v-if="loading && list.length === 0" class="loading-box">
				<text class="loading-tip">搜索中...</text>
			</view>
			<view v-else-if="list.length === 0" class="empty-box">
				<EmptyState icon="🔍" text="未找到相关课程" />
			</view>
			<view v-else class="course-list">
				<CourseCard v-for="(item, index) in list" :key="item.id || index"
					:title="item.name" :desc="item.topic || item.position"
					:price="''" :count="''" :image="courseImages[item.id]"
					:color="getColor(index)" :tag="item.topic || item.position" :show-tag="true" :show-price="false"
					@click="goDetail(item)" />
			</view>
			<view v-if="list.length > 0 && finished" class="list-end">
				<text class="end-text">— 已经到底了 —</text>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCourses, getCoursePictures } from '@/api/course'
import { getImageUrl } from '@/utils/helpers'

const statusBarHeight = ref(20)
const keyword = ref('')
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
		const res = await getCourses({ page: page.value, size: 10 })
		const records = safeArray(res)
		const kw = keyword.value.trim().toLowerCase()
		const matched = kw
			? records.filter(c => String(c.name || '').toLowerCase().includes(kw))
			: records
		for (const course of matched) {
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
		list.value = [...list.value, ...matched]
		if (records.length < 10) finished.value = true
		else page.value++
	} catch (e) {
		console.error('搜索失败', e)
	} finally {
		loading.value = false
	}
}

const onLoadMore = () => { if (!finished.value && !loading.value) loadData() }
const goBack = () => uni.navigateBack()
const goDetail = (item) => {
	uni.setStorageSync('currentCourse', item)
	uni.navigateTo({ url: '/subpkg/detail/index' })
}

onMounted(() => {
	const sysInfo = uni.getSystemInfoSync()
	statusBarHeight.value = sysInfo.statusBarHeight || 20
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	keyword.value = currentPage.options?.keyword || ''
	if (keyword.value) loadData()
})
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.nav-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 100; background: $primary-gradient; }
.nav-content { display: flex; align-items: center; height: 88rpx; padding: 0 24rpx; }
.nav-back { font-size: 48rpx; color: #FFFFFF; padding: 0 16rpx; }
.nav-title { flex: 1; text-align: center; font-size: $font-xl; font-weight: 700; color: #FFFFFF; padding-right: 64rpx; }
.nav-placeholder { width: 100%; }
.scroll-content { height: calc(100vh - env(safe-area-inset-bottom)); }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-tip { font-size: $font-sm; color: $text-placeholder; }
.course-list { padding: 20rpx 32rpx; display: flex; flex-direction: column; gap: 20rpx; }
.list-end { padding: 40rpx 0; text-align: center; }
.end-text { font-size: $font-xs; color: $text-placeholder; }
</style>
