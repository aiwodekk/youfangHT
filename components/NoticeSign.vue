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
				<view
					v-if="previewPath"
					class="sign-preview-wrap"
					@tap="openFullscreen"
				>
					<image
						class="sign-preview"
						:src="previewPath"
						mode="aspectFit"
					></image>
					<view class="sign-preview-mask">
						<text class="sign-preview-tip">点击重新签名</text>
					</view>
				</view>
				<view v-else class="sign-entry" @tap="openFullscreen">
					<text class="sign-entry-text">点击开始签名</text>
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

	<view v-if="fullscreen" class="sign-full-mask">
		<view class="sign-full-bar">
			<view class="sign-full-btn" @click="cancelFullscreen">
				<text class="sign-full-btn-text">取消</text>
			</view>
			<view class="sign-full-btn" @click="clearSignature">
				<text class="sign-full-btn-text">清除</text>
			</view>
			<view class="sign-full-btn primary" @click="finishSignature">
				<text class="sign-full-btn-text">完成</text>
			</view>
		</view>
		<canvas
			class="sign-canvas-full"
			canvas-id="noticeSignCanvasFull"
			disable-scroll
			@touchstart="onTouchStart"
			@touchmove="onTouchMove"
			@touchend="onTouchEnd"
			@touchcancel="onTouchEnd"
		></canvas>
		<view class="sign-full-tip">
			<text class="sign-full-tip-text">在此区域手写签名</text>
		</view>
	</view>
</template>

<script setup>
import { ref, watch, nextTick, getCurrentInstance } from 'vue'
import { getNoticeContent } from '@/api/notice'
import { uploadFile } from '@/utils/request'

const props = defineProps({
	modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue', 'confirm', 'close'])

const instance = getCurrentInstance()

const noticeContent = ref('')
const fullscreen = ref(false)
const previewPath = ref('')
const signing = ref(false)

let ctx = null
let drawing = false
let strokes = []
let currentStroke = null
let canvasRect = null

const getWindowSize = () => {
	const info = uni.getSystemInfoSync()
	return {
		width: info.windowWidth || info.screenWidth || 375,
		height: info.windowHeight || info.screenHeight || 667
	}
}

const measureCanvas = () => {
	if (!instance) return
	uni.createSelectorQuery()
		.in(instance.proxy)
		.select('.sign-canvas-full')
		.boundingClientRect((rect) => {
			if (rect) {
				canvasRect = rect
			}
		})
		.exec()
}

const ensureCtx = () => {
	if (!ctx) {
		ctx = uni.createCanvasContext('noticeSignCanvasFull', instance.proxy)
	}
	return ctx
}

const strokePath = (c, pts) => {
	if (!pts.length) return
	c.beginPath()
	c.moveTo(pts[0].x, pts[0].y)
	for (let i = 1; i < pts.length; i++) {
		c.lineTo(pts[i].x, pts[i].y)
	}
	c.stroke()
}

const redrawCanvas = () => {
	const { width, height } = getWindowSize()
	const c = ensureCtx()
	c.clearRect(0, 0, width, height)
	c.setFillStyle('#ffffff')
	c.fillRect(0, 0, width, height)
	strokes.forEach((pts) => strokePath(c, pts))
	c.draw(false)
}

const openFullscreen = () => {
	fullscreen.value = true
	strokes = []
	currentStroke = null
	drawing = false
	nextTick(() => {
		setTimeout(() => {
			ctx = null
			const c = ensureCtx()
			c.setStrokeStyle('#1a1a1a')
			c.setLineWidth(4)
			c.setLineCap('round')
			c.setLineJoin('round')
			c.draw(false)
			measureCanvas()
		}, 100)
	})
}

const cancelFullscreen = () => {
	fullscreen.value = false
	strokes = []
	currentStroke = null
	drawing = false
}

const clearSignature = () => {
	strokes = []
	currentStroke = null
	drawing = false
	redrawCanvas()
}

const getTouchPoint = (e) => {
	const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
	if (!touch) {
		return { x: 0, y: 0 }
	}
	if (typeof touch.x === 'number') {
		return { x: touch.x, y: touch.y }
	}
	const rect = canvasRect || { left: 0, top: 0 }
	return {
		x: touch.clientX - rect.left,
		y: touch.clientY - rect.top
	}
}

const onTouchStart = (e) => {
	if (drawing) return
	drawing = true
	const p = getTouchPoint(e)
	currentStroke = [p]
	strokes.push(currentStroke)
	redrawCanvas()
}

const onTouchMove = (e) => {
	if (!drawing) return
	const p = getTouchPoint(e)
	if (currentStroke) {
		currentStroke.push(p)
	}
	redrawCanvas()
}

const onTouchEnd = () => {
	drawing = false
}

const finishSignature = () => {
	if (!strokes.length) {
		uni.showToast({ title: '请先签名', icon: 'none' })
		return
	}
	uni.canvasToTempFilePath(
		{
			canvasId: 'noticeSignCanvasFull',
			fileType: 'png',
			quality: 1,
			success: (res) => {
				previewPath.value = res.tempFilePath
				fullscreen.value = false
				strokes = []
				currentStroke = null
				drawing = false
			},
			fail: (err) => {
				console.error('导出签名失败', err)
				uni.showToast({ title: '生成签名图片失败', icon: 'none' })
			}
		},
		instance.proxy
	)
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
			previewPath.value = ''
			loadNotice()
		}
	}
)

const onMaskTap = () => {}

const onClose = () => {
	fullscreen.value = false
	emit('update:modelValue', false)
	emit('close')
}

const confirmSign = () => {
	if (signing.value) return
	if (!previewPath.value) {
		uni.showToast({ title: '请先完成签名', icon: 'none' })
		return
	}
	signing.value = true
	uploadFile('/api/stream/uploadImage', previewPath.value, 'file')
		.then((url) => {
			if (url) {
				emit('update:modelValue', false)
				emit('confirm', url)
				uni.showToast({ title: '签名成功', icon: 'success' })
			} else {
				uni.showToast({ title: '签名上传失败', icon: 'none' })
			}
		})
		.catch((err) => {
			console.error('上传签名失败', err)
			uni.showToast({ title: '签名上传失败', icon: 'none' })
		})
		.finally(() => {
			signing.value = false
		})
}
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
	font-size: 40rpx;
	font-weight: 700;
	color: #1a1a1a;
}

.notice-close {
	font-size: 36rpx;
	color: #999;
	padding: 4rpx 8rpx;
}

.notice-content {
	flex: 1;
	min-height: 0;
	max-height: 420rpx;
	padding: 24rpx;
	background: #F8F9FA;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	box-sizing: border-box;
}

.notice-text {
	font-size: 32rpx;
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
	font-size: 32rpx;
	color: #333;
	font-weight: 500;
}

.sign-preview-wrap {
	position: relative;
	width: 100%;
	height: 200px;
	background: #FFFFFF;
	border: 2rpx dashed #02898a;
	border-radius: 16rpx;
	box-sizing: border-box;
	overflow: hidden;
}

.sign-preview {
	width: 100%;
	height: 100%;
}

.sign-preview-mask {
	position: absolute;
	inset: 0;
	background: rgba(0, 0, 0, 0.35);
	display: flex;
	align-items: center;
	justify-content: center;
}

.sign-preview-tip {
	font-size: 28rpx;
	color: #FFFFFF;
	background: rgba(0, 0, 0, 0.4);
	padding: 8rpx 24rpx;
	border-radius: 24rpx;
}

.sign-entry {
	width: 100%;
	height: 200px;
	background: #FFFFFF;
	border: 2rpx dashed #02898a;
	border-radius: 16rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
}

.sign-entry-text {
	font-size: 32rpx;
	color: #02898a;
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
	font-size: 34rpx;
	color: #333;
}

.notice-btn.confirm .btn-text {
	color: #FFFFFF;
	font-weight: 600;
}

.sign-full-mask {
	position: fixed;
	inset: 0;
	z-index: 9999;
	background: #FFFFFF;
}

.sign-full-bar {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	z-index: 2;
	height: 88rpx;
	padding: 0 40rpx;
	padding-top: 24rpx;
	box-sizing: border-box;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.sign-full-btn {
	padding: 12rpx 28rpx;
	border-radius: 32rpx;
	background: #f2f3f4;
}

.sign-full-btn.primary {
	background: #02898a;
}

.sign-full-btn-text {
	font-size: 32rpx;
	color: #333;
}

.sign-full-btn.primary .sign-full-btn-text {
	color: #FFFFFF;
	font-weight: 600;
}

.sign-canvas-full {
	position: absolute;
	top: 112rpx;
	left: 0;
	right: 0;
	bottom: 0;
	width: 100%;
	height: calc(100% - 112rpx);
	background: #FFFFFF;
}

.sign-full-tip {
	position: absolute;
	bottom: 48rpx;
	left: 0;
	right: 0;
	z-index: 2;
	display: flex;
	justify-content: center;
	pointer-events: none;
}

.sign-full-tip-text {
	font-size: 28rpx;
	color: #bbb;
	background: rgba(0, 0, 0, 0.06);
	padding: 8rpx 28rpx;
	border-radius: 24rpx;
}
</style>