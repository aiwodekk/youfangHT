<template>
	<view class="empty-state">
		<view class="empty-icon">
			<text class="icon-text">{{ icon }}</text>
		</view>
		<text class="empty-text">{{ text }}</text>
		<view v-if="showAction" class="empty-action" @click="$emit('action')">
			<text class="action-text">{{ actionText }}</text>
		</view>
	</view>
</template>

<script setup>
defineProps({
	icon: { type: String, default: '📭' },
	text: { type: String, default: '暂无数据' },
	showAction: { type: Boolean, default: false },
	actionText: { type: String, default: '去看看' }
})
defineEmits(['action'])
</script>

<style lang="scss" scoped>
.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 120rpx 0;
}

.empty-icon {
	width: 160rpx;
	height: 160rpx;
	border-radius: 50%;
	background: #F0F8F8;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 32rpx;
}

.icon-text {
	font-size: 72rpx;
}

.empty-text {
	font-size: 32rpx;
	color: #999999;
	margin-bottom: 32rpx;
}

.empty-action {
	padding: 16rpx 48rpx;
	background: #02898a;
	border-radius: 40rpx;
}

.action-text {
	font-size: 32rpx;
	color: #FFFFFF;
}
</style>
