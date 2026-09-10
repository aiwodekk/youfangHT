<template>
	<view class="tab-filter">
		<view
			v-for="(item, index) in tabs"
			:key="index"
			class="tab-item"
			:class="{ active: current === index }"
			@click="$emit('change', index)"
		>
			<text class="tab-text">{{ item }}</text>
			<view v-if="current === index" class="tab-indicator"></view>
		</view>
	</view>
</template>

<script setup>
defineProps({
	tabs: { type: Array, required: true },
	current: { type: Number, default: 0 }
})
defineEmits(['change'])
</script>

<style lang="scss" scoped>
.tab-filter {
	display: flex;
	background: #FFFFFF;
	padding: 0 32rpx;
	border-bottom: 1rpx solid #F0F0F0;
}

.tab-item {
	position: relative;
	padding: 24rpx 0;
	margin-right: 48rpx;
	flex-shrink: 0;
}

.tab-text {
	font-size: 32rpx;
	color: #666666;
	transition: all 0.3s;
}

.tab-item.active .tab-text {
	color: #02898a;
	font-weight: 600;
}

.tab-indicator {
	position: absolute;
	bottom: 0;
	left: 50%;
	transform: translateX(-50%);
	width: 40rpx;
	height: 6rpx;
	background: #02898a;
	border-radius: 3rpx;
}
</style>
