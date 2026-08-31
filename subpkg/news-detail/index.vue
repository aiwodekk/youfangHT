<template>
	<view class="page">
		<web-view v-if="url" :src="url"></web-view>
		<view v-else class="content-section">
			<view v-show="detail" class="news-content">
				<text class="news-title">{{ detail.title }}</text>
				<view class="news-meta">
					<text class="meta-source">有方研学</text>
					<text class="meta-time">{{ detail.publish_time }}</text>
				</view>
				<view class="news-body">
					<text class="body-text">{{ detail.content }}</text>
				</view>
			</view>
			<view v-show="!detail" class="empty-state">
				<view class="empty-box">
					<text class="icon-text">📄</text>
					<text class="empty-text">暂无内容</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const url = ref('')
const detail = ref(null)

onMounted(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage.options

	if (options.url) {
		url.value = decodeURIComponent(options.url)
	} else {
		const stored = uni.getStorageSync('currentNews')
		if (stored) detail.value = stored
	}
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
}

.content-section {
	padding: 32rpx;
}

.news-title {
	font-size: $font-xl;
	font-weight: 700;
	color: $text-primary;
	display: block;
	margin-bottom: 20rpx;
	line-height: 1.5;
}

.news-meta {
	display: flex;
	justify-content: space-between;
	padding-bottom: 24rpx;
	margin-bottom: 32rpx;
	border-bottom: 1rpx solid $border-light;
}

.meta-source {
	font-size: $font-sm;
	color: $primary;
}

.meta-time {
	font-size: $font-sm;
	color: $text-placeholder;
}

.news-body {
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
}

.body-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.8;
}

.empty-state {
	padding: 120rpx 0;
}

.empty-box {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.icon-text {
	font-size: 72rpx;
	margin-bottom: 32rpx;
}

.empty-text {
	font-size: 28rpx;
	color: #999999;
}
</style>
