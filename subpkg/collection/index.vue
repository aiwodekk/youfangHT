<template>
	<view class="page">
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

			<view v-else-if="list.length === 0" class="empty-box">
				<EmptyState icon="⭐" text="暂无收藏研学路线" show-action action-text="去发现" @action="goMore" />
			</view>

			<view v-else class="collection-list">
				<CourseCard
					v-for="(item, index) in list"
					:key="item.id || index"
					:title="item.name"
					:desc="item.topic || item.position"
					:price="''"
					:count="item.studentNumber"
					:image="courseImages[item.id]"
					:color="getColor(index)"
					:tag="item.topic || item.position"
					:show-tag="true"
					:show-price="false"
					@click="goDetail(item)"
				/>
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
</style>
