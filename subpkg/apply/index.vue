<template>
	<view class="page">
		<!-- 课程信息摘要 -->
		<view class="course-summary">
			<view class="summary-info">
				<text class="summary-name text-ellipsis">{{ course.name }}</text>
			<view class="summary-meta">
				<!-- <text class="summary-price">¥{{ unitPrice }}/人</text> -->
				<!-- <text class="summary-sep">|</text> -->
				<!-- <text class="summary-dep">{{ rule.departure_location || course.position || '待定' }}</text> -->
			</view>
			<view class="summary-meta" v-if="rule.departure_time">
				<text class="summary-dep">行程时间：{{ formatDate(rule.departure_time) }}—{{ formatDate(rule.end_time) }}</text>
			</view>
			</view>
		</view>

		<scroll-view class="scroll-content" scroll-y>
			<!-- 学员信息 -->
			<view class="form-section">
				<view class="section-title">
					<view class="title-indicator"></view>
					<text class="title-text">学员信息</text>
				</view>

				<view v-for="(student, index) in students" :key="index" class="student-card">
					<view class="card-header">
						<text class="student-index">学员 {{ index + 1 }}</text>
						<view v-if="students.length > 1" class="remove-btn" @click="removeStudent(index)">
							<text class="remove-text">移除</text>
						</view>
					</view>

					<view class="form-group">
						<view class="form-item">
							<text class="item-label">姓名</text>
							<input class="item-input" v-model="student.name" placeholder="请输入学员姓名" />
						</view>
						<view class="form-item">
							<text class="item-label">性别</text>
							<view class="radio-group">
								<view
									v-for="g in ['男', '女']"
									:key="g"
									class="radio-item"
									:class="{ active: student.gender === g }"
									@click="student.gender = g"
								>
									<text class="radio-text">{{ g }}</text>
								</view>
							</view>
						</view>
					<view class="form-item">
						<text class="item-label">身高</text>
						<view class="input-with-unit">
							<input class="item-input" v-model="student.height" type="number" placeholder="请输入身高" @input="onAutoMatchSize" />
							<text class="unit">cm</text>
						</view>
					</view>
					<view class="form-item">
						<text class="item-label">体重</text>
						<view class="input-with-unit">
							<input class="item-input" v-model="student.weight" type="digit" placeholder="请输入体重" @input="onAutoMatchSize" />
							<text class="unit">kg</text>
						</view>
					</view>
					<view class="form-item">
						<text class="item-label">衣服尺码</text>
						<view class="picker-content" @click="openSizePicker(index)">
							<text :class="['picker-text', student.size ? '' : 'placeholder']">
								{{ student.size || '请选择衣服尺码' }}
							</text>
							<text class="picker-arrow">›</text>
						</view>
					</view>
						<view class="form-item">
							<text class="item-label">学校</text>
							<picker v-if="schoolOptions.length" class="item-picker" :range="schoolOptions" @change="onSchoolChange($event, index)">
								<view class="picker-content">
									<text :class="['picker-text', student.school ? '' : 'placeholder']">
										{{ student.school || '请选择学校' }}
									</text>
									<text class="picker-arrow">›</text>
								</view>
							</picker>
							<input v-else class="item-input" v-model="student.school" placeholder="请输入就读学校" />
						</view>
						<view class="form-item">
							<text class="item-label">年级</text>
							<picker class="item-picker" :range="gradeOptions" @change="onGradeChange($event, index)">
								<view class="picker-content">
									<text :class="['picker-text', student.grade ? '' : 'placeholder']">
										{{ student.grade || '请选择年级' }}
									</text>
									<text class="picker-arrow">›</text>
								</view>
							</picker>
						</view>
						<view class="form-item">
							<text class="item-label">班级</text>
							<picker class="item-picker" :range="classOptions" @change="onClassChange($event, index)">
								<view class="picker-content">
									<text :class="['picker-text', student.classes ? '' : 'placeholder']">
										{{ student.classes || '请选择班级' }}
									</text>
									<text class="picker-arrow">›</text>
								</view>
							</picker>
						</view>
						<view class="form-item">
							<text class="item-label">学生电话</text>
							<input class="item-input" v-model="student.phone" type="number" placeholder="请输入联系电话" />
						</view>
						<view class="form-item">
							<text class="item-label">身份证号</text>
							<input class="item-input" v-model="student.idCard" placeholder="请输入身份证号码" />
						</view>
						<view class="form-item">
							<text class="item-label">过敏信息</text>
							<input class="item-input" v-model="student.allergy" placeholder="如：‘花粉过敏’，‘鸡蛋过敏’" />
						</view>
						<view class="form-item">
							<text class="item-label">健康状况</text>
							<view class="radio-group">
								<view
									v-for="h in healthOptions"
									:key="h"
									class="radio-item"
									:class="{ active: student.health === h }"
									@click="student.health = h"
								>
									<text class="radio-text">{{ h }}</text>
								</view>
							</view>
						</view>
						<view v-if="student.health === '有特殊情况'" class="form-item">
							<text class="item-label">健康说明</text>
							<input class="item-input" v-model="student.healthDesc" placeholder="请填写健康状况说明" />
						</view>
					</view>
				</view>

				<view class="add-student" @click="addStudent">
					<text class="add-icon">+</text>
					<text class="add-text">添加学员</text>
				</view>
			</view>

			<!-- 联系人信息 -->
			<view class="form-section">
				<view class="section-title">
					<view class="title-indicator"></view>
					<text class="title-text">联系人信息</text>
				</view>

				<view class="form-group">
					<view class="form-item">
						<text class="item-label">联系人姓名</text>
						<input class="item-input" v-model="contact.name" placeholder="请输入联系人姓名" />
					</view>
					<view class="form-item">
						<text class="item-label">联系人电话</text>
						<input class="item-input" v-model="contact.phone" type="number" placeholder="请输入联系电话" />
					</view>
					<view class="form-item">
						<text class="item-label">身份证号</text>
						<input class="item-input" v-model="contact.idCard" placeholder="请输入联系人身份证号" />
					</view>
					<view class="form-item">
						<text class="item-label">与学员关系</text>
						<view class="radio-group">
							<view
								v-for="r in ['父亲', '母亲', '其他']"
								:key="r"
								class="radio-item"
								:class="{ active: contact.relationship === r }"
								@click="contact.relationship = r"
							>
								<text class="radio-text">{{ r }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 底部提交 -->
		<view class="bottom-bar safe-bottom">
			<view class="total-info">
				<!-- <text class="total-label">合计</text>
				<view class="total-price">
					<text class="price-symbol">¥</text>
					<text class="price-num">{{ totalPrice }}</text>
				</view> -->
			</view>
			<view class="submit-btn" @click="handleSubmit">
				<text class="submit-text">提交报名</text>
			</view>
		</view>

		<!-- 尺码选择弹窗 -->
		<view v-if="showSizePicker" class="size-picker-mask" @click="closeSizePicker">
			<view class="size-picker-panel" @click.stop>
				<view class="size-picker-header">
					<text class="size-picker-title">选择衣服尺码</text>
					<text class="size-picker-close" @click="closeSizePicker">✕</text>
				</view>
				<scroll-view class="size-tabs" scroll-x>
					<view class="size-tabs-inner">
						<view
							v-for="(item, i) in clothSizes"
							:key="item.id"
							class="size-tab"
							:class="{ active: i === sizePickerSelect }"
							@click="selectSizeTab(i)"
						>
							<text class="size-tab-text">{{ item.name }}</text>
						</view>
					</view>
				</scroll-view>
				<view class="size-pic-area">
					<swiper
						v-if="sizePickerSelect >= 0 && clothSizes[sizePickerSelect] && clothSizes[sizePickerSelect].pictures.length"
						class="size-swiper"
						:indicator-dots="true"
						circular
					>
						<swiper-item v-for="(url, pi) in clothSizes[sizePickerSelect].pictures" :key="pi">
							<image class="size-pic-img" :src="formatPicUrl(url)" mode="aspectFit" />
						</swiper-item>
					</swiper>
					<view v-else class="size-pic-empty">
						<text class="size-pic-empty-text">暂无图片</text>
					</view>
				</view>
				<view class="size-picker-footer">
					<view class="size-picker-btn" @click="confirmSize">
						<text class="size-picker-btn-text">确认选择</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { formatDate, getImageUrl } from '@/utils/helpers'
import { useUserStore } from '@/store/user'
import { getClothSizes } from '@/api/course'
import { getSchools } from '@/api/actions'

const course = ref({})
const rule = ref({})
const userStore = useUserStore()
const schoolOptions = ref([])
const gradeOptions = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三', '高一', '高二', '高三']
const classOptions = Array.from({ length: 50 }, (_, i) => `${i + 1}班`)
const healthOptions = ['健康', '有特殊情况']

const clothSizes = ref([])
const sizeOptions = computed(() => clothSizes.value.map((s) => s.name))
const showSizePicker = ref(false)
const sizePickerIndex = ref(0)
const sizePickerSelect = ref(-1)

const formatPicUrl = (url) => getImageUrl(url)

const openSizePicker = (index) => {
	sizePickerIndex.value = index
	const currentSize = students.value[index].size
	let select = clothSizes.value.findIndex((s) => s.name === currentSize)
	if (select === -1 && clothSizes.value.length) select = 0
	sizePickerSelect.value = select
	showSizePicker.value = true
}

const closeSizePicker = () => {
	showSizePicker.value = false
}

const selectSizeTab = (i) => {
	sizePickerSelect.value = i
}

const confirmSize = () => {
	if (sizePickerSelect.value < 0 || !clothSizes.value[sizePickerSelect.value]) {
		uni.showToast({ title: '请选择尺码', icon: 'none' })
		return
	}
	students.value[sizePickerIndex.value].size = clothSizes.value[sizePickerSelect.value].name
	showSizePicker.value = false
}

const createStudent = () => ({
	name: '', gender: '男', height: '', weight: '', size: '', school: '', grade: '', classes: '', phone: '', idCard: '', allergy: '', health: '健康', healthDesc: ''
})

const students = ref([createStudent()])
const contact = ref({ name: '', phone: '', idCard: '', relationship: '父亲' })

const formatYuan = (price) => {
	return (Number(price) || 0).toFixed(2)
}

const unitPrice = computed(() => {
	return formatYuan(Number(rule.value?.price) || 0)
})

const totalPrice = computed(() => {
	return (Number(unitPrice.value) * students.value.length).toFixed(2)
})

const addStudent = () => {
	students.value.push(createStudent())
}

const removeStudent = (index) => {
	students.value.splice(index, 1)
}

const onGradeChange = (e, index) => {
	students.value[index].grade = gradeOptions[e.detail.value]
}

const onSchoolChange = (e, index) => {
	students.value[index].school = schoolOptions.value[e.detail.value]
}

const onClassChange = (e, index) => {
	students.value[index].classes = classOptions[e.detail.value]
}

const autoMatchSize = (height, weight) => {
	const list = clothSizes.value
	if (!list.length) return ''
	const h = Number(height) || 0
	const w = Number(weight) || 0
	if (!h) return ''
	// 假设尺码按从小到大排序，身高区间按份数均分
	const span = 120 / list.length
	let idx = 0
	for (let i = 0; i < list.length; i++) {
		if (h <= 110 + i * span) { idx = i; break }
		idx = i
	}
	if (w) {
		idx = Math.max(0, Math.min(list.length - 1, idx + (w >= h - 60 ? 1 : w <= h - 95 ? -1 : 0)))
	}
	return list[idx].name
}

const onAutoMatchSize = () => {
	students.value.forEach((s) => {
		s.size = autoMatchSize(s.height, s.weight)
	})
}

const isPhoneValid = (phone) => /^1[3-9]\d{9}$/.test(phone)

const isIdCardValid = (idCard) => /(^\d{15}$)|(^\d{17}[\dXx]$)/.test(idCard)

const validate = () => {
	for (let i = 0; i < students.value.length; i++) {
		const s = students.value[i]
		const required = [
			{ field: s.name, name: '姓名' },
			{ field: s.height, name: '身高' },
			{ field: s.school, name: '学校' },
			{ field: s.grade, name: '年级' },
			{ field: s.phone, name: '联系电话' },
			{ field: s.idCard, name: '身份证号' }
		]
		for (const r of required) {
			if (!r.field) {
				uni.showToast({ title: `学员${i + 1}的${r.name}不能为空`, icon: 'none' })
				return false
			}
		}
		if (!isPhoneValid(s.phone)) {
			uni.showToast({ title: `学员${i + 1}的手机号格式不正确`, icon: 'none' })
			return false
		}
		if (!isIdCardValid(s.idCard)) {
			uni.showToast({ title: `学员${i + 1}的身份证号格式不正确`, icon: 'none' })
			return false
		}
		if (s.health === '有特殊情况' && !s.healthDesc) {
			uni.showToast({ title: `请填写学员${i + 1}的健康状况说明`, icon: 'none' })
			return false
		}
	}

	if (!contact.value.name) {
		uni.showToast({ title: '请输入联系人姓名', icon: 'none' })
		return false
	}
	if (!contact.value.phone) {
		uni.showToast({ title: '请输入联系人电话', icon: 'none' })
		return false
	}
	if (!isPhoneValid(contact.value.phone)) {
		uni.showToast({ title: '联系人手机号格式不正确', icon: 'none' })
		return false
	}
	if (!contact.value.idCard) {
		uni.showToast({ title: '请输入联系人身份证号', icon: 'none' })
		return false
	}
	if (!isIdCardValid(contact.value.idCard)) {
		uni.showToast({ title: '联系人身份证号格式不正确', icon: 'none' })
		return false
	}
	return true
}

const isDeadlinePassed = () => {
	if (!rule.value?.registration_deadline) return false
	const deadline = new Date(rule.value.registration_deadline).getTime()
	if (isNaN(deadline)) return false
	if (Date.now() > deadline) {
		uni.showToast({ title: '该班期已超过报名截止时间，无法报名', icon: 'none' })
		return true
	}
	return false
}

const handleSubmit = () => {
	if (!validate()) return

	if (isDeadlinePassed()) return

	const num = students.value.length

	const studentsPayload = students.value.map(s => ({
		name: s.name,
		gender: s.gender === '女' ? 2 : 1,
		height: Number(s.height) || 0,
		weight: Number(s.weight) || 0,
		cloth: s.size || autoMatchSize(s.height, s.weight),
		education: s.school,
		grade: s.grade,
		classes: s.classes,
		mobile: s.phone,
		id_card: s.idCard,
		allergy: s.allergy || '无',
		health_status: s.health === '健康' ? 1 : 2,
		health_desc: s.health === '有特殊情况' ? s.healthDesc : ''
	}))

	const guardiansPayload = [{
		name: contact.value.name,
		mobile: contact.value.phone,
		id_card: contact.value.idCard,
		role: contact.value.relationship === '父亲' ? 1 : contact.value.relationship === '母亲' ? 2 : 3
	}]

	const courseId = course.value.id || course.value.courseId
	const rulePrice = Number(rule.value?.price) || 0
	const ruleOriginal = Number(rule.value?.original_price) || rulePrice

	const orderData = {
		course_id: courseId,
		course_rule_id: rule.value.id,
		departure_time: rule.value.departure_time || course.value.departure_time,
		original_price: ruleOriginal * num,
		discount_price: rulePrice * num,
		num,
		on_off: 0,
		personal_school: Number(userStore.applicationMethod) === 1 ? 1 : 0,
		students: studentsPayload,
		guardians: guardiansPayload,
		courseName: course.value.name,
		departureLocation: rule.value.departure_location || course.value.position,
		unitPrice: unitPrice.value,
		totalPrice: totalPrice.value,
		quantity: num
	}

	uni.setStorageSync('orderData', orderData)
	uni.navigateTo({
		url: `/subpkg/payment/index?courseId=${courseId}&price=${totalPrice.value}&quantity=${num}`
	})
}

onMounted(async () => {
	const stored = uni.getStorageSync('applyCourse')
	if (stored) course.value = stored
	const storedRule = uni.getStorageSync('applyRule')
	if (storedRule) rule.value = storedRule
	try {
		const list = await getClothSizes()
		if (Array.isArray(list)) clothSizes.value = list
	} catch (e) {
		console.error('获取尺码列表失败', e)
	}
	try {
		const list = await getSchools()
		if (Array.isArray(list)) schoolOptions.value = list.map((s) => s.name)
	} catch (e) {
		console.error('获取学校列表失败', e)
	}
})
</script>

<style lang="scss" scoped>
.page {
	height: 100vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	background: $bg-page;
}

.course-summary {
	flex-shrink: 0;
	background: #FFFFFF;
	padding: 24rpx 32rpx;
	margin-bottom: 2rpx;
}

.course-summary .summary-name {
	font-size: $font-md;
	font-weight: 600;
	color: $text-primary;
	display: block;
	margin-bottom: 8rpx;
}

.summary-meta {
	display: flex;
	align-items: center;
}

.summary-price {
	font-size: $font-base;
	color: $price-color;
	font-weight: 600;
}

.summary-sep {
	font-size: $font-sm;
	color: $text-placeholder;
	margin: 0 16rpx;
}

.summary-dep {
	font-size: $font-sm;
	color: $text-secondary;
}

.scroll-content {
	flex: 1;
	min-height: 0;
	height: auto;
}

.form-section {
	margin: 20rpx 32rpx;
	background: #FFFFFF;
	border-radius: $radius-lg;
	padding: 28rpx;
	box-shadow: $shadow-sm;
}

.section-title {
	display: flex;
	align-items: center;
	margin-bottom: 28rpx;
}

.title-indicator {
	width: 6rpx;
	height: 32rpx;
	background: $primary;
	border-radius: 3rpx;
	margin-right: 16rpx;
}

.title-text {
	font-size: $font-md;
	font-weight: 700;
	color: $text-primary;
}

.student-card {
	margin-bottom: 28rpx;
	padding-bottom: 28rpx;
	border-bottom: 1rpx solid $border-light;
}

.student-card:last-of-type {
	margin-bottom: 0;
	border-bottom: none;
}

.card-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.student-index {
	font-size: $font-md;
	font-weight: 600;
	color: $primary;
}

.remove-btn {
	padding: 8rpx 16rpx;
	background: #FFF5F0;
	border-radius: $radius-sm;
}

.remove-text {
	font-size: $font-xs;
	color: $price-color;
}

.form-item {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 1rpx solid $border-light;
}

.form-item:last-child {
	border-bottom: none;
}

.item-label {
	font-size: $font-base;
	color: $text-primary;
	width: 180rpx;
	flex-shrink: 0;
}

.item-input {
	flex: 1;
	font-size: $font-base;
	color: $text-primary;
	text-align: right;
}

.input-with-unit {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.unit {
	font-size: $font-sm;
	color: $text-placeholder;
	margin-left: 8rpx;
}

.radio-group {
	flex: 1;
	display: flex;
	justify-content: flex-end;
	gap: 16rpx;
}

.radio-item {
	padding: 10rpx 28rpx;
	border-radius: $radius-full;
	background: $bg-page;
	transition: all 0.3s;
}

.radio-item.active {
	background: $primary;
}

.radio-text {
	font-size: $font-sm;
	color: $text-secondary;
}

.radio-item.active .radio-text {
	color: #FFFFFF;
}

.picker-content {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.item-picker {
	flex: 1;
	min-width: 0;
}

.picker-text {
	font-size: $font-base;
	color: $text-primary;
}

.picker-text.placeholder {
	color: $text-placeholder;
}

.picker-arrow {
	font-size: $font-lg;
	color: $text-placeholder;
	margin-left: 8rpx;
}

.add-student {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 24rpx;
	border: 2rpx dashed $border-color;
	border-radius: $radius-md;
	margin-top: 20rpx;
}

.add-icon {
	font-size: 40rpx;
	color: $primary;
	margin-right: 12rpx;
}

.add-text {
	font-size: $font-base;
	color: $primary;
}

.bottom-bar {
	flex-shrink: 0;
	background: #FFFFFF;
	display: flex;
	align-items: center;
	padding: 16rpx 32rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
	z-index: 100;
}

.total-info {
	flex: 1;
	display: flex;
	align-items: baseline;
}

.total-label {
	font-size: $font-sm;
	color: $text-placeholder;
	margin-right: 12rpx;
}

.total-price {
	display: flex;
	align-items: baseline;
}

.price-symbol {
	font-size: $font-base;
	color: $price-color;
	font-weight: 600;
}

.price-num {
	font-size: 44rpx;
	color: $price-color;
	font-weight: 700;
}

.submit-btn {
	padding: 0 64rpx;
	height: 80rpx;
	background: $primary-gradient;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.submit-text {
	font-size: $font-md;
	color: #FFFFFF;
	font-weight: 600;
}

/* 尺码选择弹窗 */
.size-picker-mask {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: flex-end;
}

.size-picker-panel {
	width: 100%;
	background: #FFFFFF;
	border-radius: 32rpx 32rpx 0 0;
	padding: 32rpx 32rpx 40rpx;
	box-sizing: border-box;
}

.size-picker-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.size-picker-title {
	font-size: $font-md;
	font-weight: 700;
	color: $text-primary;
}

.size-picker-close {
	font-size: 36rpx;
	color: $text-placeholder;
	padding: 4rpx 8rpx;
}

.size-tabs {
	white-space: nowrap;
	width: 100%;
	margin-bottom: 24rpx;
}

.size-tabs-inner {
	display: inline-flex;
	gap: 16rpx;
}

.size-tab {
	padding: 14rpx 32rpx;
	border-radius: $radius-full;
	background: $bg-page;
	transition: all 0.3s;
}

.size-tab.active {
	background: $primary;
}

.size-tab-text {
	font-size: $font-base;
	color: $text-secondary;
}

.size-tab.active .size-tab-text {
	color: #FFFFFF;
	font-weight: 600;
}

.size-pic-area {
	height: 400rpx;
	background: $bg-page;
	border-radius: $radius-md;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 32rpx;
}

.size-swiper {
	width: 100%;
	height: 400rpx;
}

.size-pic-img {
	width: 100%;
	height: 400rpx;
}

.size-pic-empty {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	height: 100%;
}

.size-pic-empty-text {
	font-size: $font-base;
	color: $text-placeholder;
}

.size-picker-footer {
	display: flex;
	justify-content: center;
}

.size-picker-btn {
	padding: 0 120rpx;
	height: 88rpx;
	background: $primary-gradient;
	border-radius: $radius-full;
	display: flex;
	align-items: center;
	justify-content: center;
}

.size-picker-btn-text {
	font-size: $font-md;
	color: #FFFFFF;
	font-weight: 600;
}
</style>
