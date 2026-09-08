<template>
	<view v-if="modelValue" class="notice-mask" @click="onMaskTap">
		<view class="notice-sheet" @click.stop>
			<view class="notice-header">
				<text class="notice-title">行前告知书</text>
				<text class="notice-close" @click="onClose">✕</text>
			</view>

			<scroll-view scroll-y class="notice-content">
				<text class="notice-text">{{ noticeContent || '加载中...' }}</text>
			</scroll-view>

			<view class="sign-area">
				<view class="sign-title">
					<text class="sign-title-text">请在下方签名确认（默认必须签署）</text>
				</view>
				<view class="sign-canvas-wrap">
					<canvas
						class="sign-canvas"
						canvas-id="noticeSignCanvas"
						@touchstart="onTouchStart"
						@touchmove="onTouchMove"
						@touchend="onTouchEnd"
					></canvas>
					<view v-if="!hasDrawn" class="sign-placeholder">
						<text class="sign-placeholder-text">手指在此处签名</text>
					</view>
					<view v-if="hasDrawn" class="sign-clear" @click="clearCanvas">
						<text class="sign-clear-text">清除</text>
					</view>
				</view>
			</view>

			<view class="notice-btns">
				<view class="notice-btn cancel" @click="onClose">
					<text class="btn-text">拒绝</text>
				</view>
				<view class="notice-btn confirm" @click="confirmSign">
					<text class="btn-text">签名确认</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { getNoticeContent } from '@/api/notice'
import { uploadFile } from '@/utils/request'

const props = defineProps({
	modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue', 'confirm', 'close'])

const noticeContent = ref('')
const hasDrawn = ref(false)
const signing = ref(false)

let ctx = null
let drawing = false

const ensureCtx = () => {
	if (!ctx) {
		ctx = uni.createCanvasContext('noticeSignCanvas')
	}
	return ctx
}

const loadNotice = async () => {
	try {
		const res = await getNoticeContent()
		noticeContent.value = res?.content || ''
	} catch (e) {
		console.error('获取行前告知书失败', e)
		noticeContent.value = ''
	}
}

watch(
	() => props.modelValue,
	(val) => {
		if (val) {
			hasDrawn.value = false
			loadNotice()
			// 等 canvas 渲染完成再初始化
			setTimeout(() => {
				ctx = null
				const c = ensureCtx()
				c.setStrokeStyle('#1a1a1a')
				c.setLineWidth(3)
				c.setLineCap('round')
				c.setLineJoin('round')
				c.draw(false)
			}, 300)
		}
	}
)

const onMaskTap = () => {}

const onClose = () => {
	emit('update:modelValue', false)
	emit('close')
}

const getTouchPoint = (e) => {
	const touch = e.touches && e.touches[0]
	if (!touch) {
		return { x: 0, y: 0 }
	}
	// 小程序中 touches[0] 已包含相对 canvas 的坐标
	return { x: touch.x, y: touch.y }
}

const onTouchStart = (e) => {
	drawing = true
	const c = ensureCtx()
	const p = getTouchPoint(e)
	hasDrawn.value = true
	c.beginPath()
	c.moveTo(p.x, p.y)
	c.draw(true)
}

const onTouchMove = (e) => {
	if (!drawing) return
	const c = ensureCtx()
	const p = getTouchPoint(e)
	c.lineTo(p.x, p.y)
	c.stroke()
	c.draw(true)
}

const onTouchEnd = () => {
	drawing = false
}

const clearCanvas = () => {
	const c = ensureCtx()
	c.clearRect(0, 0, 400, 200)
	c.setStrokeStyle('#1a1a1a')
	c.setLineWidth(3)
	c.setLineCap('round')
	c.setLineJoin('round')
	c.draw(false)
	hasDrawn.value = false
}

const confirmSign = () => {
	if (signing.value) return
	if (!hasDrawn.value) {
		uni.showToast({ title: '请先签名', icon: 'none' })
		return
	}
	signing.value = true
	uni.canvasToTempFilePath({
		canvasId: 'noticeSignCanvas',
		fileType: 'png',
		quality: 1,
		success: async (res) => {
			try {
				const url = await uploadFile('/api/stream/uploadImage', res.tempFilePath, 'file')
				if (url) {
					emit('update:modelValue', false)
					emit('confirm', url)
					uni.showToast({ title: '签名成功', icon: 'success' })
				} else {
					uni.showToast({ title: '签名上传失败', icon: 'none' })
				}
			} catch (err) {
				console.error('上传签名失败', err)
				uni.showToast({ title: '签名上传失败', icon: 'none' })
			} finally {
				signing.value = false
			}
		},
		fail: (err) => {
			console.error('导出签名失败', err)
			uni.showToast({ title: '生成签名图片失败', icon: 'none' })
			signing.value = false
		}
	})
}

onMounted(() => {
	if (props.modelValue) {
		loadNotice()
		setTimeout(() => {
			ctx = null
			const c = ensureCtx()
			c.setStrokeStyle('#1a1a1a')
			c.setLineWidth(3)
			c.setLineCap('round')
			c.setLineJoin('round')
			c.draw(false)
		}, 300)
	}
})
</script>

<style lang="scss" scoped>
.notice-mask {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: flex-end;
}

.notice-sheet {
	width: 100%;
	background: #FFFFFF;
	border-radius: 32rpx 32rpx 0 0;
	padding: 32rpx 32rpx 40rpx;
	box-sizing: border-box;
	max-height: 90vh;
	display: flex;
	flex-direction: column;
}

.notice-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.notice-title {
	font-size: 36rpx;
	font-weight: 700;
	color: #1a1a1a;
}

.notice-close {
	font-size: 32rpx;
	color: #999;
	padding: 4rpx 8rpx;
}

.notice-content {
	max-height: 420rpx;
	padding: 24rpx;
	background: #F8F9FA;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	box-sizing: border-box;
}

.notice-text {
	font-size: 28rpx;
	color: #333;
	line-height: 1.7;
}

.sign-area {
	margin-bottom: 24rpx;
}

.sign-title {
	margin-bottom: 16rpx;
}

.sign-title-text {
	font-size: 28rpx;
	color: #333;
	font-weight: 500;
}

.sign-canvas-wrap {
	position: relative;
	height: 200px;
	background: #FFFFFF;
	border: 2rpx dashed #02898a;
	border-radius: 16rpx;
	overflow: hidden;
}

.sign-canvas {
	width: 400px;
	height: 200px;
}

.sign-placeholder {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	pointer-events: none;
}

.sign-placeholder-text {
	font-size: 26rpx;
	color: #bbb;
}

.sign-clear {
	position: absolute;
	top: 12rpx;
	right: 12rpx;
	padding: 8rpx 24rpx;
	background: rgba(0, 0, 0, 0.06);
	border-radius: 24rpx;
}

.sign-clear-text {
	font-size: 24rpx;
	color: #666;
}

.notice-btns {
	display: flex;
	gap: 24rpx;
}

.notice-btn {
	flex: 1;
	height: 88rpx;
	border-radius: 44rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.notice-btn.cancel {
	background: #F0F1F2;
}

.notice-btn.confirm {
	background: #02898a;
}

.btn-text {
	font-size: 30rpx;
	color: #333;
}

.notice-btn.confirm .btn-text {
	color: #FFFFFF;
	font-weight: 600;
}
</style>