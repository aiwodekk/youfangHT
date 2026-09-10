<template>
	<view class="page">
		<view class="search-header">
			<view class="search-bar">
				<image class="search-icon" src="/static/icons/搜索.svg" />
				<input class="search-input" v-model="keyword" placeholder="搜索研学课程"
					confirm-type="search" @confirm="onSearch" :focus="true" />
				<text v-if="keyword" class="clear-btn" @click="keyword = ''">✕</text>
			</view>
			<text class="cancel-btn" @click="goBack">取消</text>
		</view>
		<view v-if="keyword" class="search-result">
			<text class="result-hint">搜索: {{ keyword }}</text>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'

const keyword = ref('')

const onSearch = () => {
	if (!keyword.value.trim()) return
	uni.navigateTo({
		url: '/subpkg/search-result/index?keyword=' + encodeURIComponent(keyword.value)
	})
}
const goBack = () => uni.navigateBack()
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $bg-page; }
.search-header { display: flex; align-items: center; padding: 20rpx 32rpx; background: #FFFFFF; }
.search-bar { flex: 1; display: flex; align-items: center; height: 72rpx; background: $bg-page; border-radius: 36rpx; padding: 0 24rpx; }
.search-icon { width: 36rpx; height: 36rpx; margin-right: 12rpx; }
.search-input { flex: 1; font-size: $font-md; color: $text-primary; }
.clear-btn { font-size: 28rpx; color: $text-placeholder; padding: 0 12rpx; }
.cancel-btn { font-size: $font-md; color: $primary; margin-left: 20rpx; }
.search-result { padding: 20rpx 32rpx; }
.result-hint { font-size: $font-sm; color: $text-secondary; }
</style>
