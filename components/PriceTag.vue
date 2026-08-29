<template>
	<view class="price-tag" :class="{ large: size === 'large' }">
		<text class="symbol">¥</text>
		<text class="amount">{{ amount }}</text>
		<text v-if="unit" class="unit">{{ unit }}</text>
	</view>
</template>

<script setup>
defineProps({
	amount: { type: [String, Number], default: '0' },
	unit: { type: String, default: '' },
	size: { type: String, default: 'normal' }
})
</script>

<style lang="scss" scoped>
.price-tag {
	display: inline-flex;
	align-items: baseline;
	color: $price-color;
}

.symbol {
	font-size: 24rpx;
	font-weight: 600;
}

.amount {
	font-size: 32rpx;
	font-weight: 700;
	margin-left: 2rpx;
}

.unit {
	font-size: 22rpx;
	color: $text-placeholder;
	margin-left: 4rpx;
}

.large {
	.symbol { font-size: 28rpx; }
	.amount { font-size: 44rpx; }
	.unit { font-size: 24rpx; }
}
</style>
