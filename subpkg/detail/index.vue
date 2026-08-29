<template>
	<view class="page">
		<!-- 自定义导航栏 -->
		<view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
			<view class="nav-content">
				<view class="nav-back" @click="goBack">
					<text class="back-icon">‹</text>
				</view>
				<text class="nav-title">研学详情</text>
				<view class="nav-placeholder"></view>
			</view>
		</view>
		<view class="nav-placeholder" :style="{ height: (statusBarHeight + 44) + 'px' }"></view>

		<scroll-view class="scroll-content" scroll-y>
			<!-- 课程轮播 -->
			<view class="banner-section">
				<swiper
					class="banner-swiper"
					:indicator-dots="true"
					indicator-color="rgba(255,255,255,0.4)"
					indicator-active-color="#FFFFFF"
					:circular="true"
				>
					<swiper-item v-for="(img, index) in bannerImages" :key="index">
						<image class="banner-image" :src="img" mode="aspectFill" />
					</swiper-item>
					<swiper-item v-if="bannerImages.length === 0">
						<view class="banner-placeholder" :style="{ background: course.color || '#02898a' }">
							<text class="placeholder-text">{{ course.name }}</text>
						</view>
					</swiper-item>
				</swiper>
			</view>

			<!-- 课程基本信息 -->
			<view class="info-card">
				<view class="info-header">
					<text class="course-name">{{ course.name }}</text>
					<view class="info-meta">
						<view class="meta-item">
							<text class="meta-label">👤</text>
							<text class="meta-value">{{ course.studentNumber || 0 }}人已报名</text>
						</view>
						<view class="meta-item">
							<text class="meta-label">📍</text>
							<text class="meta-value">{{ course.position }}</text>
						</view>
					</view>
				</view>

				<view class="price-row">
					<view class="price-group">
						<text class="price-label">研学费用</text>
						<view class="price-amount">
							<text class="price-symbol">¥</text>
							<text class="price-num">{{ course.price }}</text>
							<text class="price-unit">/人</text>
						</view>
					</view>
					<view class="schedule-info">
						<text class="schedule-label">行程天数</text>
						<text class="schedule-value">{{ course.schedule }}</text>
					</view>
				</view>

				<!-- 出发信息 -->
				<view class="departure-section">
					<view class="departure-row" v-if="course.departureLocation">
						<text class="dep-label">出发地</text>
						<text class="dep-value">{{ course.departureLocation }}</text>
					</view>
					<view class="departure-row" v-if="course.departureTime">
						<text class="dep-label">出发时间</text>
						<text class="dep-value">{{ course.departureTime }}</text>
					</view>
					<view class="departure-row" v-if="course.deadline">
						<text class="dep-label">截止报名</text>
						<text class="dep-value deadline">{{ course.deadline }}</text>
					</view>
				</view>
			</view>

			<!-- Tab切换内容 -->
			<view class="detail-tabs">
				<view
					v-for="(tab, index) in tabs"
					:key="index"
					class="detail-tab"
					:class="{ active: currentTab === index }"
					@click="currentTab = index"
				>
					<text class="tab-text">{{ tab }}</text>
					<view v-if="currentTab === index" class="tab-bar"></view>
				</view>
			</view>

			<!-- 课程介绍 -->
			<view v-show="currentTab === 0" class="tab-content">
				<view v-if="course.introduction" class="rich-text">
					<text class="content-text">{{ course.introduction }}</text>
				</view>
				<view v-else class="empty-content">
					<text class="empty-text">暂无介绍</text>
				</view>
			</view>

			<!-- 课程特色 -->
			<view v-show="currentTab === 1" class="tab-content">
				<view v-if="course.courseFeatures && course.courseFeatures.length > 0" class="feature-list">
					<view v-for="(feature, index) in course.courseFeatures" :key="index" class="feature-item">
						<view class="feature-dot"></view>
						<text class="feature-text">{{ feature }}</text>
					</view>
				</view>
				<view v-else class="empty-content">
					<text class="empty-text">暂无特色信息</text>
				</view>
			</view>
		</scroll-view>

		<!-- 底部操作栏 -->
		<view class="bottom-bar safe-bottom">
			<view class="bar-actions">
				<view class="action-item" @click="toggleLike">
					<text class="action-icon">{{ isLiked ? '❤️' : '🤍' }}</text>
					<text class="action-text">喜欢</text>
				</view>
				<view class="action-item" @click="toggleFavorite">
					<text class="action-icon">{{ isFavorited ? '⭐' : '☆' }}</text>
					<text class="action-text">收藏</text>
				</view>
			</view>
			<view class="bar-buttons">
				<view class="btn-service" @click="goService">
					<text class="btn-text">咨询客服</text>
				</view>
				<view class="btn-apply" @click="goApply">
					<text class="btn-text">立即报名</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCoursePictures, getCourseRules } from '@/api/course'
import { likeCourse, dislikeCourse, isLikeCourse } from '@/api/actions'
import { getImageUrl } from '@/utils/helpers'
import { useAuth } from '@/composables/useAuth'

const { requireLogin } = useAuth()

const statusBarHeight = ref(20)
const course = ref({})
const bannerImages = ref([])
const currentTab = ref(0)
const tabs = ['课程介绍', '课程特色']
const isLiked = ref(false)
const isFavorited = ref(false)

const loadCourseDetail = async () => {
	const id = course.value.id
	if (!id) return

	try {
		const pics = await getCoursePictures(id)
		const imgList = Array.isArray(pics) ? pics
			: Array.isArray(pics?.data) ? pics.data : []
		if (imgList.length > 0) {
			bannerImages.value = imgList.map(p => getImageUrl(typeof p === 'string' ? p : p.path)).filter(Boolean)
		}
	} catch (e) {
		console.error(e)
	}

	// 检查是否喜欢/收藏
	try {
		const liked = await isLikeCourse(id)
		isLiked.value = !!liked
	} catch (e) {}
}

const toggleLike = () => {
	requireLogin(async () => {
		const id = course.value.id
		try {
			if (isLiked.value) {
				await dislikeCourse(id)
				isLiked.value = false
				uni.showToast({ title: '已取消喜欢', icon: 'none' })
			} else {
				await likeCourse(id)
				isLiked.value = true
				uni.showToast({ title: '已喜欢', icon: 'success' })
			}
		} catch (e) {}
	})
}

const toggleFavorite = () => {
	toggleLike()
}

const goApply = () => {
	requireLogin(() => {
		uni.setStorageSync('applyCourse', course.value)
		uni.navigateTo({ url: '/subpkg/apply/index' })
	})
}

const goService = () => {
	uni.navigateTo({ url: '/subpkg/service/index' })
}

const goBack = () => {
	uni.navigateBack()
}

onMounted(() => {
	const sysInfo = uni.getSystemInfoSync()
	statusBarHeight.value = sysInfo.statusBarHeight || 20

	const stored = uni.getStorageSync('currentCourse')
	if (stored) {
		course.value = stored
		loadCourseDetail()
	}
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
	padding-bottom: 140rpx;
}

.nav-bar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 100;
	background: $primary-gradient;
}

.nav-content {
	display: flex;
	align-items: center;
	height: 88rpx;
	padding: 0 24rpx;
}

.nav-back {
	padding: 16rpx;
}

.back-icon {
	font-size: 44rpx;
	color: #FFFFFF;
	font-weight: 300;
}

.nav-title {
	flex: 1;
	text-align: center;
	font-size: $font-lg;
	font-weight: 600;
	color: #FFFFFF;
}

.nav-placeholder {
	width: 100%;
}

.scroll-content {
	height: calc(100vh - 140rpx);
}

.banner-section {
	padding: 0;
}

.banner-swiper {
	height: 400rpx;
}

.banner-image {
	width: 100%;
	height: 100%;
}

.banner-placeholder {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.placeholder-text {
	font-size: $font-xxl;
	color: #FFFFFF;
	font-weight: 700;
}

.info-card {
	margin: -24rpx 32rpx 0;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	position: relative;
	z-index: 10;
	box-shadow: $shadow-md;
}

.info-header {
	margin-bottom: 24rpx;
}

.course-name {
	font-size: $font-xl;
	font-weight: 700;
	color: $text-primary;
	display: block;
	margin-bottom: 16rpx;
}

.info-meta {
	display: flex;
	gap: 32rpx;
}

.meta-item {
	display: flex;
	align-items: center;
}

.meta-label {
	font-size: $font-sm;
	margin-right: 8rpx;
}

.meta-value {
	font-size: $font-sm;
	color: $text-secondary;
}

.price-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 24rpx 0;
	border-top: 1rpx solid $border-light;
	border-bottom: 1rpx solid $border-light;
}

.price-label, .schedule-label {
	font-size: $font-xs;
	color: $text-placeholder;
	display: block;
	margin-bottom: 8rpx;
}

.price-group {
	display: flex;
	flex-direction: column;
}

.price-amount {
	display: flex;
	align-items: baseline;
}

.price-symbol {
	font-size: $font-base;
	color: $price-color;
	font-weight: 600;
}

.price-num {
	font-size: 48rpx;
	color: $price-color;
	font-weight: 700;
}

.price-unit {
	font-size: $font-sm;
	color: $text-placeholder;
	margin-left: 4rpx;
}

.schedule-info {
	text-align: right;
}

.schedule-value {
	font-size: $font-md;
	color: $text-primary;
	font-weight: 600;
}

.departure-section {
	padding-top: 24rpx;
}

.departure-row {
	display: flex;
	align-items: center;
	padding: 12rpx 0;
}

.dep-label {
	font-size: $font-sm;
	color: $text-placeholder;
	width: 140rpx;
}

.dep-value {
	font-size: $font-sm;
	color: $text-primary;
	flex: 1;
}

.deadline {
	color: $price-color;
	font-weight: 500;
}

.detail-tabs {
	display: flex;
	margin: 24rpx 32rpx 0;
	background: #FFFFFF;
	border-radius: $radius-lg;
	overflow: hidden;
}

.detail-tab {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 24rpx 0 20rpx;
	position: relative;
}

.tab-text {
	font-size: $font-base;
	color: $text-secondary;
	transition: all 0.3s;
}

.detail-tab.active .tab-text {
	color: $primary;
	font-weight: 600;
}

.tab-bar {
	width: 40rpx;
	height: 6rpx;
	background: $primary;
	border-radius: 3rpx;
	margin-top: 8rpx;
}

.tab-content {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	box-shadow: $shadow-sm;
}

.content-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.8;
}

.feature-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.feature-item {
	display: flex;
	align-items: flex-start;
}

.feature-dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 6rpx;
	background: $primary;
	margin-top: 12rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
}

.feature-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.6;
}

.empty-content {
	padding: 60rpx 0;
	text-align: center;
}

.empty-text {
	font-size: $font-sm;
	color: $text-placeholder;
}

.bottom-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #FFFFFF;
	display: flex;
	align-items: center;
	padding: 16rpx 32rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
	z-index: 100;
}

.bar-actions {
	display: flex;
	margin-right: 32rpx;
}

.action-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 8rpx 20rpx;
}

.action-icon {
	font-size: 36rpx;
}

.action-text {
	font-size: $font-xs;
	color: $text-placeholder;
	margin-top: 4rpx;
}

.bar-buttons {
	flex: 1;
	display: flex;
	gap: 16rpx;
}

.btn-service, .btn-apply {
	flex: 1;
	height: 80rpx;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-service {
	background: #F0F8F8;
	border: 2rpx solid $primary;
}

.btn-service .btn-text {
	color: $primary;
	font-size: $font-base;
	font-weight: 600;
}

.btn-apply {
	background: $primary-gradient;
}

.btn-apply .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}
</style>
