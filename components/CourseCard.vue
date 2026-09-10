<template>
	<view class="course-card" @click="$emit('click')">
		<view class="card-cover" :style="{ backgroundColor: color }">
			<image
				v-if="image"
				class="cover-image"
				:src="image"
				mode="aspectFill"
			/>
			<view v-else class="cover-placeholder">
				<text class="cover-icon">📚</text>
			</view>
			<view v-if="showTag && tag" class="card-tag">
				<text class="tag-text">{{ tag }}</text>
			</view>
		</view>
		<view class="card-body">
			<text class="card-title text-ellipsis">{{ title }}</text>
			<text class="card-desc text-ellipsis">{{ desc }}</text>
			<view class="card-footer">
				<view v-if="showPrice" class="price-group">
					<text class="price-symbol">¥</text>
					<text class="price-value">{{ price }}</text>
					<text v-if="unit" class="price-unit">{{ unit }}</text>
				</view>
				<text v-if="count" class="card-count">{{ count }}人学习</text>
			</view>
		</view>
	</view>
</template>

<script setup>
defineProps({
	title: { type: String, default: '' },
	desc: { type: String, default: '' },
	price: { type: [String, Number], default: '0' },
	unit: { type: String, default: '' },
	count: { type: [String, Number], default: '' },
	image: { type: String, default: '' },
	color: { type: String, default: '#02898a' },
	tag: { type: String, default: '' },
	showTag: { type: Boolean, default: false },
	showPrice: { type: Boolean, default: true }
})
defineEmits(['click'])
</script>

<style lang="scss" scoped>
.course-card {
	background: #FFFFFF;
	border-radius: $radius-lg;
	overflow: hidden;
	box-shadow: $shadow-sm;
	transition: transform 0.2s;

	&:active {
		transform: scale(0.98);
	}
}

.card-cover {
	position: relative;
	width: 100%;
	height: 320rpx;
	overflow: hidden;
}

.cover-image {
	width: 100%;
	height: 100%;
}

.cover-placeholder {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.cover-icon {
	font-size: 80rpx;
	opacity: 0.6;
}

.card-tag {
	position: absolute;
	top: 16rpx;
	left: 16rpx;
	padding: 6rpx 20rpx;
	background: rgba(2, 137, 138, 0.9);
	border-radius: $radius-full;
}

.tag-text {
	font-size: 24rpx;
	color: #FFFFFF;
}

.card-body {
	padding: 24rpx;
}

.card-title {
	font-size: $font-md;
	font-weight: 600;
	color: $text-primary;
	display: block;
	margin-bottom: 8rpx;
}

.card-desc {
	font-size: $font-sm;
	color: $text-placeholder;
	display: block;
	margin-bottom: 16rpx;
}

.card-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.price-group {
	display: flex;
	align-items: baseline;
}

.price-symbol {
	font-size: $font-sm;
	color: $price-color;
	font-weight: 600;
}

.price-value {
	font-size: $font-xl;
	color: $price-color;
	font-weight: 700;
	margin-left: 4rpx;
}

.price-unit {
	font-size: $font-xs;
	color: $text-placeholder;
	margin-left: 4rpx;
}

.card-count {
	font-size: $font-xs;
	color: $text-placeholder;
}
</style>
