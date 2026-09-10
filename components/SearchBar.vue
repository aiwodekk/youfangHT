<template>
	<view class="search-bar" @click="$emit('click')">
		<view class="search-inner">
			<image class="search-icon" src="/static/icons/搜索.svg" />
			<text class="search-placeholder">{{ placeholder }}</text>
		</view>
	</view>
</template>

<script setup>
defineProps({
	placeholder: { type: String, default: '搜索研学课程' }
})
defineEmits(['click'])
</script>

<style lang="scss" scoped>
.search-bar {
	padding: 20rpx 32rpx;
	background: #FFFFFF;
}

.search-inner {
	display: flex;
	align-items: center;
	height: 72rpx;
	background: #F5F6FA;
	border-radius: 36rpx;
	padding: 0 28rpx;
}

.search-icon {
	width: 36rpx;
	height: 36rpx;
	margin-right: 16rpx;
}

.search-placeholder {
	font-size: 28rpx;
	color: #999999;
}
</style>
