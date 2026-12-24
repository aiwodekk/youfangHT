<template>
	<view class="page">
		<scroll-view class="scroll-content" scroll-y>
			<!-- 课程轮播 -->
			<view class="banner-section">
				<swiper class="banner-swiper" :indicator-dots="true" indicator-color="rgba(255,255,255,0.4)"
					indicator-active-color="#FFFFFF" :circular="true">
					<swiper-item v-for="(img, index) in bannerImages" :key="index">
						<image class="banner-image" :src="img" mode="aspectFill" />
					</swiper-item>
					<swiper-item v-if="bannerImages.length === 0">
						<view class="banner-placeholder" :style="{ background: course.color || '#02898a' }">
							<text class="placeholder-text">{{ course.name }}</text>
						</view>
					</swiper-item>
				</swiper>
			</view>

			<!-- 课程基本信息 -->
			<view class="info-card" v-show="displayPrice(selectedRule) > 0.01">
				<view class="info-header">
					<text class="course-name">{{ course.name }}</text>
					<view class="info-meta">
						<view class="meta-item">
							<image class="order-icon" src="/static/icons/年级.svg"  style="margin-right: 10rpx;"/>
							<text class="meta-value">{{ course.student || '--' }}</text>
						</view>
						<view class="meta-item">
							<image class="order-icon" src="/static/icons/导航.svg" />
							<text class="meta-value">{{ course.position }}</text>
						</view>
						<view class="meta-item" v-if="course.transport">
							<image class="order-icon" src="/static/icons/交通.svg" />
							<text class="meta-value">{{ course.transport }}</text>
						</view>
					</view>
				</view>

				<view class="price-row">
					<view class="price-group">
						<text class="price-label">活动费用</text>
						<view class="price-amount">
							<text class="price-symbol">¥</text>
							<text class="price-num">{{ selectedRule ? displayPrice(selectedRule) : '--' }}</text>
							<text class="price-unit">/人</text>
						</view>
					</view>
					<view class="schedule-info">
						<text class="schedule-label">行程天数</text>
						<text class="schedule-value">{{ durationText }}</text>
					</view>
				</view>

				<!-- 出发信息(班期选择) -->
				<view class="departure-section">
					<view class="departure-row" @click="openRulePicker">
						<text class="dep-label">出发时间</text>
						<text class="dep-value" :class="{ placeholder: !selectedRule }">
							{{ selectedRule ? formatDate(selectedRule.departure_time) : '请选择出发时间' }}
						</text>
						<text class="picker-arrow">›</text>
					</view>
					<view class="departure-row" @click="openRulePicker">
						<text class="dep-label">出发地</text>
						<text class="dep-value" :class="{ placeholder: !selectedRule }">
							{{ selectedRule ? (selectedRule.departure_location || '待定') : '请选择出发地' }}
						</text>
						<text class="picker-arrow">›</text>
					</view>
					<view class="departure-row" v-if="selectedRule && selectedRule.registration_deadline">
						<text class="dep-label">截止报名</text>
						<text class="dep-value deadline">{{ formatDateTime(selectedRule.registration_deadline) }}</text>
					</view>
				</view>

				<!-- 班期选择弹窗 -->
				<view v-if="showRulePicker" class="rule-mask" @click="showRulePicker = false">
					<view class="rule-sheet" @click.stop>
						<view class="sheet-title">选择出发班期</view>
						<scroll-view scroll-y class="rule-list">
							<view v-for="(rule, index) in rules" :key="rule.id || index" class="rule-item"
								:class="{ active: selectedIndex === index }" @click="selectRule(index)">
								<view class="rule-main">
									<text class="rule-time">{{ formatDate(rule.departure_time) }}</text>
									<text class="rule-dep">{{ rule.departure_location }}</text>
								</view>
								<view class="rule-side">
									<text class="rule-price">¥{{ displayPrice(rule) }}/人</text>
									<text v-if="rule.registration_deadline" class="rule-deadline">截止：{{
										formatDateTime(rule.registration_deadline) }}</text>
								</view>
							</view>
						</scroll-view>
						<view class="sheet-btn" @click="confirmRule">确定</view>
					</view>
				</view>
			</view>

			<!-- Tab切换内容 -->
			<view class="detail-tabs">
				<view v-for="(tab, index) in tabs" :key="index" class="detail-tab"
					:class="{ active: currentTab === index }" @click="currentTab = index">
					<text class="tab-text">{{ tab }}</text>
					<view v-if="currentTab === index" class="tab-bar"></view>
				</view>
			</view>

			<!-- 课程介绍 -->
			<view v-show="currentTab === 0" class="tab-content">
				<view v-if="course.introduction" class="rich-text">
					<rich-text :nodes="formatRichText(course.introduction)"></rich-text>
				</view>
				<view v-else class="empty-content">
					<text class="empty-text">暂无介绍</text>
				</view>
			</view>

			<!-- 课程特色 -->
			<view v-show="currentTab === 1" class="tab-content">
				<view v-if="course.feature" class="rich-text">
					<rich-text :nodes="formatRichText(course.feature)"></rich-text>
				</view>
				<view v-else class="empty-content">
					<text class="empty-text">暂无特色信息</text>
				</view>
			</view>
		</scroll-view>

		<!-- 底部操作栏 -->
		<view class="bottom-bar safe-bottom">
			<view class="bar-actions">
				<view class="action-item" @click="toggleLike">
					<image class="action-icon" :src="isLiked ? '/static/icons/收藏1.svg' : '/static/icons/收藏.png'" />
					<text class="action-text">收藏</text>
				</view>
			</view>
			<view class="bar-buttons">
				<view class="btn-service" @click="goService">
					<text class="btn-text">咨询客服</text>
				</view>
				<view class="btn-apply" @click="handleApply">
					<text class="btn-text">立即报名</text>
				</view>
			</view>
		</view>

		<!-- 服务协议弹窗 -->
		<view v-if="showAgreement" class="agreement-mask">
			<view class="agreement-sheet">
				<view class="agreement-title">{{ agreementTitle }}</view>
				<scroll-view scroll-y class="agreement-content">
					<text class="agreement-txt">{{ agreementBody }}</text>
				</scroll-view>
				<view class="agreement-agree">
					<view class="agree-item" :class="{ active: agreed }" @click="agreed = !agreed">
						<text class="agree-check">{{ agreed ? '✓' : '' }}</text>
						<text class="agree-label">我已阅读并同意以上服务协议</text>
					</view>
				</view>
				<view class="agreement-btns">
					<view class="agree-btn agree-cancel" @click="showAgreement = false">
						<text class="btn-text">拒绝</text>
					</view>
					<view class="agree-btn agree-confirm" @click="confirmAgreement">
						<text class="btn-text">同意并报名</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app'
import { getCourseDetail } from '@/api/course'
import { getServiceAgreement } from '@/api/notice'
import { likeCourse, dislikeCourse, isLikeCourse } from '@/api/actions'
import { getImageUrl, formatDate, formatDateTime, formatRichText } from '@/utils/helpers'
import { openCustomerService } from '@/utils/service'
import { useAuth } from '@/composables/useAuth'
import { useUserStore } from '@/store/user'

const { requireLogin } = useAuth()
const userStore = useUserStore()

const course = ref({})
const bannerImages = ref([])
const currentTab = ref(0)
const tabs = ['课程介绍', '课程特色']
const isLiked = ref(false)
const isFavorited = ref(false)

const rules = ref([])
const selectedIndex = ref(-1)
const selectedRule = ref(null)
const showRulePicker = ref(false)
const showAgreement = ref(false)
const agreed = ref(false)

const durationText = computed(() => {
	const d = course.value.duration_day
	const n = course.value.duration_night
	if (d != null) return `${d}天${n != null ? n + '晚' : ''}`
	return course.value.schedule || ''
})

const agreementText = ref(`预订限制
此线路因服务能力有限，无法接待婴儿（14天-2周岁（不含））及70周岁以上老人。如产品确认单或补充条款中的约定与旅游合同主协议不一致的，以产品确认单或补充条款为准。

单人/多人入住政策
综合考量目前常规团队出行人群结构并考虑实际入住体验等因素，本产品暂时无法提供拼房。报价是按照2成人入住1间房计算的价格。

成团说明
甲方最晚在出行前2天发送出行通知，或工作人员的确认电话，请保持电话畅通并留意来电。如未收到请及时联系班主任老师。

预订及出行须知（甲方为活动参与方，乙方为活动举办方）
1. 增强安全意识，平安健康出游。甲方家长在参加研学活动前应如实告知子女身体健康状况。患有传染性或突发性疾病【如：肝病，心脏病，癫痫病、脑性急病、呼吸道急病、肺病、癌症、血液病、敏感性皮肤病、其他传染性疾病及医生建议不适合脱离法定监护人独立参加公众活动及剧烈运动的其他病症】家长隐瞒不报，所产生后果一律由甲方家长自行承担。
2. 甲方参训学员不得携带贵重物品，如手机、相机、首饰等，如有携带而又丢失的，由甲方自己负责。
3. 为了保证所有学生的安全及活动质量，甲方参训人员必须服从带队老师的组织与安排，若涉及危害自身或他人人身安全的行为，且多次劝阻无果的情况下乙方有权通知甲方并终止其活动资格。
4. 甲方在此次活动中要遵守团队纪律，不打架斗殴，文明礼貌，服从带队老师的安排和管理。
5. 甲方必须按指定时间、地点参加特训营，如未及时参加，视为自动放弃。
6. 甲方在活动期间因意外造成的伤害事故，根据实际情况所产生的费用由乙方及相关机构承担，因战争、自然灾害及其他不可抗拒原因造成的伤害乙方不承担相关责任。
7. 甲方在活动期间所产生的照片图像、影视资料，只要不违背法律规定的范畴，乙方都可以免费使用，甲方不得干涉。
8. 为确保未成年人出行安全，未成年出行由监护人签订出行同意书。
9. 请甲方在预订时务必提供准确、完整的信息（姓名、性别、证件号码、联系方式等），以免产生预订错误，影响出行。如因信息错误造成损失，由甲方自行承担。
10. 若发生乙方已尽合理义务但仍不能避免的事件或者不可抗力因素导致合同解除的，乙方与甲方皆无责。
11. 违约扣费：以实际发生的费用为准扣除相关费用。

出行指南及法规
请尊重当地的饮食习惯、习俗禁忌、宗教礼仪等，入乡随俗，融入当地的民风民情。在您预订及出游过程中，请格外关注中国外交部领事司发布的安全提醒和中华人民共和国文化和旅游部的出行提示。
为了您人身、财产的安全，请您避免在公开场合暴露贵重物品及大量现金。
游泳、漂流、潜水、滑雪、溜冰、探险、热气球、高山索道等活动项目，均存在危险。参与前请根据自身条件量力而行。

保障提示
为了维护切实履行好普通消费者权益保护等方面的义务，甲方会基于交易安全和公平原则对包括但不限于扰乱系统、网络攻击、刷单、倒卖转售的订单及注册账号、用户信息、交易数量存在异常的订单进行交易风险判定，此部分不符合交易安全和公平原则的订单甲方有权采取警示、暂停或者终止服务等措施且不承担因此原因取消订单的任何责任。`)

const agreementTitle = computed(() => {
	const text = agreementText.value || ''
	const idx = text.indexOf('\n')
	if (idx === -1) return text.trim()
	return text.slice(0, idx).trim()
})

const agreementBody = computed(() => {
	const text = agreementText.value || ''
	const idx = text.indexOf('\n')
	if (idx === -1) return ''
	return text.slice(idx + 1)
})

const loadServiceAgreement = async () => {
	try {
		const res = await getServiceAgreement()
		if (res?.content) {
			agreementText.value = res.content
		}
	} catch (e) {
		console.error('加载服务协议失败', e)
	}
}

const loadCourseDetail = async () => {
	const id = course.value.id
	if (!id) return

	try {
		const detail = await getCourseDetail(id)
		if (detail?.course) {
			course.value = { ...course.value, ...detail.course }
		}
		const imgList = detail?.pictures || []
		if (imgList.length > 0) {
			bannerImages.value = imgList.map(p => getImageUrl(typeof p === 'string' ? p : p.path || p.url)).filter(Boolean)
		}
		const rulesArr = Array.isArray(detail?.rules) ? detail.rules : []
		rules.value = rulesArr
		if (rulesArr.length > 0 && !selectedRule.value) {
			selectedIndex.value = 0
			selectedRule.value = rulesArr[0]
		}
	} catch (e) {
		console.error('加载课程详情失败', e)
	}

	// 检查是否喜欢/收藏
	try {
		const liked = await isLikeCourse(id)
		isLiked.value = !!liked
	} catch (e) { }
}

const toggleLike = () => {
	requireLogin(async () => {
		const id = course.value.id
		try {
			if (isLiked.value) {
				await dislikeCourse(id)
				isLiked.value = false
				uni.showToast({ title: '已取消', icon: 'none' })
			} else {
				await likeCourse(id)
				isLiked.value = true
				uni.showToast({ title: '已收藏', icon: 'success' })
			}
		} catch (e) { }
	})
}



const displayPrice = (rule) => {
	const base = Number(rule?.price) || 0
	return formatYuan(base)
}

const purchasePrice = () => {
	const base = Number(selectedRule.value?.price) || 0
	return formatYuan(base)
}

const formatYuan = (price) => {
	return (Number(price) || 0).toFixed(2)
}

const openRulePicker = () => {
	if (rules.value.length === 0) {
		uni.showToast({ title: '暂无可选班期', icon: 'none' })
		return
	}
	showRulePicker.value = true
}

const selectRule = (index) => {
	selectedIndex.value = index
	selectedRule.value = rules.value[index]
}

const confirmRule = () => {
	if (selectedIndex.value < 0) {
		uni.showToast({ title: '请选择出发班期', icon: 'none' })
		return
	}
	showRulePicker.value = false
}

const isDeadlinePassed = () => {
	if (!selectedRule.value?.registration_deadline) return false
	const deadline = new Date(selectedRule.value.registration_deadline).getTime()
	if (isNaN(deadline)) return false
	return Date.now() > deadline
}

const handleApply = () => {
	if (!selectedRule.value) {
		uni.showToast({ title: '请选择出发地和出发时间', icon: 'none' })
		return
	}
	if (isDeadlinePassed()) {
		uni.showToast({ title: '该班期已超过报名截止时间，无法报名', icon: 'none' })
		return
	}
	agreed.value = false
	showAgreement.value = true
}

const confirmAgreement = () => {
	if (!agreed.value) {
		uni.showToast({ title: '请阅读完所有的服务协议!', icon: 'none' })
		return
	}
	if (isDeadlinePassed()) {
		uni.showToast({ title: '该班期已超过报名截止时间，无法报名', icon: 'none' })
		return
	}
	requireLogin(() => {
		showAgreement.value = false
		uni.setStorageSync('applyCourse', course.value)
		uni.setStorageSync('applyRule', selectedRule.value)
		uni.navigateTo({ url: '/subpkg/apply/index' })
	})
}

const goService = () => {
	openCustomerService()
}

onMounted(() => {
	loadServiceAgreement()
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const options = currentPage.options || {}
	if (options.id) {
		uni.removeStorageSync('currentCourse')
		course.value = { id: Number(options.id) }
		loadCourseDetail()
		return
	}
	const stored = uni.getStorageSync('currentCourse')
	if (stored) {
		course.value = stored
		loadCourseDetail()
	}
})

onShareAppMessage(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const id = Number(currentPage?.options?.id) || course.value.id || uni.getStorageSync('currentCourse')?.id
	const shareImage = course.value.share_image_url ? getImageUrl(course.value.share_image_url) : (bannerImages.value[0] || '')
	return {
		title: course.value.name || '活动课程',
		imageUrl: shareImage,
		path: id ? `/subpkg/detail/index?id=${id}` : '/pages/home/index'
	}
})

onShareTimeline(() => {
	const pages = getCurrentPages()
	const currentPage = pages[pages.length - 1]
	const id = Number(currentPage?.options?.id) || course.value.id || uni.getStorageSync('currentCourse')?.id
	const shareImage = course.value.share_image_url ? getImageUrl(course.value.share_image_url) : (bannerImages.value[0] || '')
	return {
		title: course.value.name || '活动课程',
		imageUrl: shareImage,
		query: id ? `id=${id}` : ''
	}
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
	padding-bottom: 140rpx;
}

.scroll-content {
	height: calc(100vh - env(safe-area-inset-bottom));
	padding-bottom: 140rpx;
	box-sizing: border-box;
}

.banner-section {
	padding: 0;
}

.banner-swiper {
	height: 400rpx;
}

.banner-image {
	width: 100%;
	height: 100%;
}

.banner-placeholder {
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.placeholder-text {
	font-size: $font-xxl;
	color: #FFFFFF;
	font-weight: 700;
}

.info-card {
	margin: -24rpx 32rpx 0;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	position: relative;
	z-index: 10;
	box-shadow: $shadow-md;
}

.info-header {
	margin-bottom: 24rpx;
}

.course-name {
	font-size: $font-xl;
	font-weight: 700;
	color: $text-primary;
	display: block;
	margin-bottom: 16rpx;
}

.info-meta {
	display: flex;
	gap: 32rpx;
}

.meta-item {
	display: flex;
	align-items: center;
}

.meta-label {
	font-size: $font-sm;
	margin-right: 8rpx;
}

.meta-value {
	font-size: $font-sm;
	color: $text-secondary;
}

.price-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 24rpx 0;
	border-top: 1rpx solid $border-light;
	border-bottom: 1rpx solid $border-light;
}

.price-label,
.schedule-label {
	font-size: $font-xs;
	color: $text-placeholder;
	display: block;
	margin-bottom: 8rpx;
}

.price-group {
	display: flex;
	flex-direction: column;
}

.price-amount {
	display: flex;
	align-items: baseline;
}

.price-symbol {
	font-size: $font-base;
	color: #217346;
	font-weight: 600;
}

.price-num {
	font-size: 44rpx;
	color: #217346;
	font-weight: 700;
}

.price-unit {
	font-size: $font-sm;
	color: $text-placeholder;
	margin-left: 4rpx;
}

.schedule-info {
	text-align: right;
}

.schedule-value {
	font-size: $font-md;
	color: $text-primary;
	font-weight: 600;
}

.departure-section {
	padding-top: 24rpx;
}

.departure-row {
	display: flex;
	align-items: center;
	padding: 12rpx 0;
}

.dep-label {
	font-size: $font-sm;
	color: $text-placeholder;
	width: 140rpx;
}

.dep-value {
	font-size: $font-sm;
	color: $text-primary;
	flex: 1;
}

.deadline {
	color: #217346;
	font-weight: 500;
}

.detail-tabs {
	display: flex;
	margin: 24rpx 32rpx 0;
	background: #FFFFFF;
	border-radius: $radius-lg;
	overflow: hidden;
}

.detail-tab {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 24rpx 0 20rpx;
	position: relative;
}

.tab-text {
	font-size: $font-base;
	color: $text-secondary;
	transition: all 0.3s;
}

.detail-tab.active .tab-text {
	color: $primary;
	font-weight: 600;
}

.tab-bar {
	width: 40rpx;
	height: 6rpx;
	background: $primary;
	border-radius: 3rpx;
	margin-top: 8rpx;
}

.tab-content {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 32rpx;
	box-shadow: $shadow-sm;
}

.rich-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.8;
	word-break: break-word;

	::v-deep p {
		margin: 0 0 16rpx;
	}
}

.content-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.8;
}

.feature-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.feature-item {
	display: flex;
	align-items: flex-start;
}

.feature-dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 6rpx;
	background: $primary;
	margin-top: 12rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
}

.feature-text {
	font-size: $font-base;
	color: $text-secondary;
	line-height: 1.6;
}

.empty-content {
	padding: 60rpx 0;
	text-align: center;
}

.empty-text {
	font-size: $font-sm;
	color: $text-placeholder;
}

.bottom-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #FFFFFF;
	display: flex;
	align-items: center;
	padding: 16rpx 32rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
	z-index: 100;
}

.bar-actions {
	display: flex;
	margin-right: 32rpx;
}

.action-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 8rpx 20rpx;
}

.action-icon {
	width: 48rpx;
	height: 48rpx;
}

.action-text {
	font-size: $font-xs;
	color: $text-placeholder;
	margin-top: 4rpx;
}

.bar-buttons {
	flex: 1;
	display: flex;
	gap: 16rpx;
}

.btn-service,
.btn-apply {
	flex: 1;
	height: 80rpx;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.btn-service {
	background: #F0F8F8;
	border: 2rpx solid $primary;
}

.btn-service .btn-text {
	color: $primary;
	font-size: $font-base;
	font-weight: 600;
}

.btn-apply {
	background: $primary-gradient;
}

.btn-apply .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}

.dep-value.placeholder {
	color: $text-placeholder;
}

.picker-arrow {
	font-size: $font-lg;
	color: $text-placeholder;
	margin-left: 8rpx;
}

.rule-mask,
.agreement-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 200;
	display: flex;
	align-items: flex-end;
}

.rule-sheet,
.agreement-sheet {
	width: 100%;
	background: #FFFFFF;
	border-radius: $radius-lg $radius-lg 0 0;
	padding: 32rpx;
	padding-bottom: calc(40rpx + constant(safe-area-inset-bottom));
	padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
}

.rule-sheet {
	max-height: 88vh;
	display: flex;
	flex-direction: column;
	padding-bottom: 200rpx;
}

.sheet-title {
	font-size: $font-lg;
	font-weight: 700;
	color: $text-primary;
	text-align: center;
	margin-bottom: 24rpx;
	flex-shrink: 0;
}

.rule-list {
	flex: 1;
	max-height: 50vh;
	min-height: 0;
}

.rule-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 24rpx;
	border: 2rpx solid $border-light;
	border-radius: $radius-md;
	margin-bottom: 16rpx;
}

.rule-item.active {
	border-color: $primary;
	background: #F0F8F8;
}

.rule-item.closed {
	opacity: 0.6;
}

.rule-main {
	display: flex;
	flex-direction: column;
}

.rule-time {
	font-size: $font-base;
	font-weight: 600;
	color: $text-primary;
}

.rule-dep {
	font-size: $font-sm;
	color: $text-secondary;
	margin-top: 4rpx;
}

.rule-side {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.rule-price {
	font-size: $font-base;
	color: #217346;
	font-weight: 700;
}

.rule-closed {
	font-size: $font-sm;
	color: $text-placeholder;
}

.rule-deadline {
	font-size: $font-xs;
	color: $text-placeholder;
	margin-top: 4rpx;
}

.sheet-btn {
	margin-top: 24rpx;
	height: 88rpx;
	background: $primary-gradient;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
	flex-shrink: 0;
}

.agreement-sheet {
	max-height: 80vh;
	display: flex;
	flex-direction: column;
}

.agreement-title {
	font-size: $font-lg;
	font-weight: 700;
	color: $text-primary;
	text-align: center;
	margin-bottom: 24rpx;
}

.agreement-content {
	flex: 1;
	max-height: 50vh;
}

.agreement-txt {
	font-size: $font-sm;
	color: $text-secondary;
	line-height: 1.8;
	white-space: pre-wrap;
	word-break: break-all;
}

.agreement-agree {
	padding: 24rpx 0 8rpx;
}

.agree-item {
	display: flex;
	align-items: center;
}

.agree-check {
	width: 32rpx;
	height: 32rpx;
	border-radius: 50%;
	border: 2rpx solid $border-color;
	margin-right: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	color: #FFFFFF;
	background: transparent;
}

.agree-item.active .agree-check {
	background: $primary;
	border-color: $primary;
}

.agree-label {
	font-size: $font-sm;
	color: $text-primary;
	flex: 1;
}

.agreement-btns {
	display: flex;
	gap: 24rpx;
	margin-top: 16rpx;
}

.agree-btn {
	flex: 1;
	height: 80rpx;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.agree-cancel {
	background: $bg-page;
	border: 2rpx solid $border-color;
}

.agree-cancel .btn-text {
	color: $text-secondary;
	font-size: $font-base;
}

.agree-confirm {
	background: $primary-gradient;
}

.agree-confirm .btn-text {
	color: #FFFFFF;
	font-size: $font-base;
	font-weight: 600;
}

.order-icon {
	width: 60rpx;
	height: 60rpx;
}
</style>
