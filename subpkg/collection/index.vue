<template>
	<view class="page">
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

			<view v-show="!loading && list.length === 0" class="empty-box">
				<view class="empty-state">
					<view class="empty-icon">
						<text class="icon-text">⭐</text>
					</view>
					<text class="empty-text">暂无收藏活动路线</text>
					<view class="empty-action" @click="goMore">
						<text class="action-text">去发现</text>
					</view>
				</view>
			</view>

			<view v-show="!loading && list.length > 0" class="collection-list">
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
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onPullDownRefresh as onPullDown } from '@dcloudio/uni-app'
import { getLikeCourses } from '@/api/actions'
import { getCoursePictures } from '@/api/course'
import { getImageUrl } from '@/utils/helpers'

const list = ref([])
const courseImages = ref({})
const loading = ref(false)
const refreshing = ref(false)

const colors = ['#02898a', '#6C5CE7', '#0984E3', '#E17055', '#00B894']
const getColor = (i) => colors[i % colors.length]

const loadData = async () => {
	if (loading.value) return
	loading.value = true
	try {
		const res = await getLikeCourses()
		const items = Array.isArray(res) ? res
			: Array.isArray(res?.data) ? res.data
			: Array.isArray(res?.records) ? res.records
			: Array.isArray(res?.list) ? res.list : []
		list.value = items

		for (const course of items) {
			if (course.id) {
				try {
					const pics = await getCoursePictures(course.id)
					const imgPath = Array.isArray(pics) ? pics[0]
						: Array.isArray(pics?.data) ? pics.data[0] : null
					if (imgPath) {
						courseImages.value[course.id] = getImageUrl(typeof imgPath === 'string' ? imgPath : imgPath.path)
					}
				} catch (e) {}
			}
		}
	} catch (e) {
		console.error(e)
	} finally {
		loading.value = false
		refreshing.value = false
	}
}

const onRefresh = () => { refreshing.value = true; loadData() }
const goDetail = (item) => {
	uni.setStorageSync('currentCourse', item)
	uni.navigateTo({ url: '/subpkg/detail/index' })
}
const goMore = () => { uni.navigateTo({ url: '/subpkg/more/index' }) }

onPullDown(() => { loadData().then(() => uni.stopPullDownRefresh()) })

onMounted(() => loadData())
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.scroll-content { height: 100vh; }
.loading-box, .empty-box { padding: 120rpx 0; }
.loading-text { font-size: $font-sm; color: $text-placeholder; }
.collection-list { padding: 24rpx 32rpx; display: flex; flex-direction: column; gap: 20rpx; }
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
.empty-text { font-size: 28rpx; color: #999999; margin-bottom: 32rpx; }
.empty-action { padding: 16rpx 48rpx; background: #02898a; border-radius: 40rpx; }
.action-text { font-size: 28rpx; color: #FFFFFF; }
</style>
