<template>
	<view class="order-card" @click="$emit('click')">
		<view class="card-header">
			<text class="order-date">{{ date }}</text>
			<view class="status-badge" :class="statusClass">
				<text class="status-text">{{ statusText }}</text>
			</view>
		</view>
		<view class="card-body">
			<view class="order-cover" :style="{ backgroundColor: color }">
				<image v-if="image" class="cover-img" :src="image" mode="aspectFill" />
			</view>
			<view class="order-info">
				<text class="order-title text-ellipsis">{{ title }}</text>
				<view class="info-row">
					<text class="info-label">出发地</text>
					<text class="info-value">{{ departure }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">目的地</text>
					<text class="info-value">{{ destination }}</text>
				</view>
				<view class="info-row">
					<text class="info-label">人数</text>
					<text class="info-value">{{ people }}人</text>
				</view>
			</view>
		</view>
		<view v-if="showPrice" class="card-footer">
			<text class="footer-label">订单金额</text>
			<view class="footer-price">
				<text class="price-symbol">¥</text>
				<text class="price-value">{{ price }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
	title: { type: String, default: '' },
	date: { type: String, default: '' },
	status: { type: String, default: '' },
	statusText: { type: String, default: '' },
	departure: { type: String, default: '' },
	destination: { type: String, default: '' },
	people: { type: [String, Number], default: 0 },
	price: { type: [String, Number], default: '0' },
	image: { type: String, default: '' },
	color: { type: String, default: '#02898a' },
	showPrice: { type: Boolean, default: false }
})
defineEmits(['click'])

const statusClass = computed(() => {
	const map = { pending: 'status-pending', ongoing: 'status-ongoing', completed: 'status-completed', cancelled: 'status-cancelled', refunding: 'status-refunding' }
	return map[props.status] || 'status-pending'
})
</script>

<style lang="scss" scoped>
.order-card {
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	margin-bottom: 20rpx;
	box-shadow: $shadow-sm;
}

.card-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.order-date {
	font-size: $font-sm;
	color: $text-placeholder;
}

.status-badge {
	padding: 6rpx 20rpx;
	border-radius: $radius-full;
}

.status-text {
	font-size: $font-xs;
	font-weight: 500;
}

.status-pending {
	background: #FFF3E0;
	.status-text { color: #F57C00; }
}

.status-ongoing {
	background: #E8F5E9;
	.status-text { color: #43A047; }
}

.status-completed {
	background: #F0F0F0;
	.status-text { color: #999999; }
}

.status-cancelled {
	background: #FBE9E7;
	.status-text { color: #E53935; }
}

.status-refunding {
	background: #FFF3E0;
	.status-text { color: #FB8C00; }
}

.card-body {
	display: flex;
}

.order-cover {
	width: 160rpx;
	height: 120rpx;
	border-radius: $radius-md;
	overflow: hidden;
	flex-shrink: 0;
}

.cover-img {
	width: 100%;
	height: 100%;
}

.order-info {
	flex: 1;
	margin-left: 24rpx;
}

.order-title {
	font-size: $font-md;
	font-weight: 600;
	color: $text-primary;
	display: block;
	margin-bottom: 12rpx;
}

.info-row {
	display: flex;
	align-items: center;
	margin-bottom: 6rpx;
}

.info-label {
	font-size: $font-xs;
	color: $text-placeholder;
	width: 80rpx;
}

.info-value {
	font-size: $font-sm;
	color: $text-secondary;
}

.card-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 20rpx;
	padding-top: 20rpx;
	border-top: 1rpx solid $border-light;
}

.footer-label {
	font-size: $font-sm;
	color: $text-placeholder;
}

.footer-price {
	display: flex;
	align-items: baseline;
}

.price-symbol {
	font-size: $font-sm;
	color: $price-color;
	font-weight: 600;
}

.price-value {
	font-size: $font-lg;
	color: $price-color;
	font-weight: 700;
}
</style>
