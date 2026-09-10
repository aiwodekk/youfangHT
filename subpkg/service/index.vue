<template>
	<view class="page">
		<!-- 客服信息卡片 -->
		<view class="info-card">
			<view class="card-header">
				<view class="header-icon">
					<text class="icon-text">📞</text>
				</view>
				<text class="header-title">联系客服</text>
			</view>

			<view class="contact-list">
				<view class="contact-item" @click="callPhone">
					<view class="item-left">
						<text class="item-icon">📱</text>
						<view class="item-info">
							<text class="item-label">客服电话</text>
							<text class="item-value" selectable>13121219387</text>
						</view>
					</view>
					<view class="item-action">
						<text class="action-text">拨打</text>
					</view>
				</view>

				<view class="contact-item" @click="copyWechat">
					<view class="item-left">
						<text class="item-icon">💬</text>
						<view class="item-info">
							<text class="item-label">微信公众号</text>
							<text class="item-value" selectable>有方青少研学</text>
						</view>
					</view>
					<view class="item-action">
						<text class="action-text">复制</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 服务时间 -->
		<view class="notice-card">
			<text class="notice-title">服务时间</text>
			<text class="notice-text">周一至周五 9:00 - 18:00</text>
			<text class="notice-text">周末及节假日 10:00 - 16:00</text>
		</view>
	</view>
</template>

<script setup>
const callPhone = () => {
	uni.makePhoneCall({
		phoneNumber: '13121219387',
		fail: () => {}
	})
}

const copyWechat = () => {
	uni.setClipboardData({
		data: '有方青少研学',
		success: () => {
			uni.showToast({ title: '已复制', icon: 'success' })
		}
	})
}
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
}

.info-card {
	margin: 24rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	box-shadow: $shadow-sm;
}

.card-header {
	display: flex;
	align-items: center;
	margin-bottom: 32rpx;
}

.header-icon {
	width: 72rpx;
	height: 72rpx;
	border-radius: 50%;
	background: $primary-gradient;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 24rpx;
}

.icon-text {
	font-size: 40rpx;
}

.header-title {
	font-size: $font-lg;
	font-weight: 700;
	color: $text-primary;
}

.contact-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 0;
	border-bottom: 1rpx solid $border-light;
}

.contact-item:last-child {
	border-bottom: none;
}

.contact-item:active {
	opacity: 0.7;
}

.item-left {
	display: flex;
	align-items: center;
	flex: 1;
}

.item-icon {
	font-size: 44rpx;
	margin-right: 24rpx;
}

.item-info {
	display: flex;
	flex-direction: column;
}

.item-label {
	font-size: $font-sm;
	color: $text-placeholder;
	margin-bottom: 6rpx;
}

.item-value {
	font-size: $font-md;
	color: $text-primary;
	font-weight: 500;
}

.item-action {
	padding: 12rpx 28rpx;
	background: #F0F8F8;
	border-radius: $radius-full;
}

.action-text {
	font-size: $font-sm;
	color: $primary;
	font-weight: 500;
}

.notice-card {
	margin: 0 32rpx;
	background: #FFF8E1;
	border-radius: $radius-lg;
	padding: 32rpx;
}

.notice-title {
	font-size: $font-md;
	font-weight: 600;
	color: #F57C00;
	display: block;
	margin-bottom: 16rpx;
}

.notice-text {
	font-size: $font-sm;
	color: #F57C00;
	display: block;
	line-height: 1.8;
}
</style>
