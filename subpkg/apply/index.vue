<template>
	<view class="page">
		<!-- 课程信息摘要 -->
		<view class="course-summary">
			<view class="summary-info">
				<text class="summary-name text-ellipsis">{{ course.name }}</text>
				<view class="summary-meta">
					<text class="summary-price">¥{{ course.price }}/人</text>
					<text class="summary-sep">|</text>
					<text class="summary-dep">{{ course.departureLocation || '待定' }}</text>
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
								<input class="item-input" v-model="student.height" type="number" placeholder="请输入身高" />
								<text class="unit">cm</text>
							</view>
						</view>
						<view class="form-item">
							<text class="item-label">学校</text>
							<input class="item-input" v-model="student.school" placeholder="请输入就读学校" />
						</view>
						<view class="form-item">
							<text class="item-label">年级班级</text>
							<picker :range="gradeOptions" @change="onGradeChange($event, index)">
								<view class="picker-content">
									<text :class="['picker-text', student.grade ? '' : 'placeholder']">
										{{ student.grade || '请选择年级班级' }}
									</text>
									<text class="picker-arrow">›</text>
								</view>
							</picker>
						</view>
						<view class="form-item">
							<text class="item-label">联系电话</text>
							<input class="item-input" v-model="student.phone" type="number" placeholder="请输入联系电话" />
						</view>
						<view class="form-item">
							<text class="item-label">身份证号</text>
							<input class="item-input" v-model="student.idCard" placeholder="请输入身份证号码" />
						</view>
						<view class="form-item">
							<text class="item-label">过敏信息</text>
							<input class="item-input" v-model="student.allergy" placeholder="如无请填写无" />
						</view>
						<view class="form-item">
							<text class="item-label">健康状况</text>
							<input class="item-input" v-model="student.health" placeholder="如无特殊请填写无" />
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
						<text class="item-label">联系电话</text>
						<input class="item-input" v-model="contact.phone" type="number" placeholder="请输入联系电话" />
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
				<text class="total-label">合计</text>
				<view class="total-price">
					<text class="price-symbol">¥</text>
					<text class="price-num">{{ totalPrice }}</text>
				</view>
			</view>
			<view class="submit-btn" @click="handleSubmit">
				<text class="submit-text">提交报名</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const course = ref({})
const gradeOptions = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三', '高一', '高二', '高三']

const createStudent = () => ({
	name: '', gender: '男', height: '', school: '', grade: '', phone: '', idCard: '', allergy: '无', health: '无'
})

const students = ref([createStudent()])
const contact = ref({ name: '', phone: '', relationship: '父亲' })

const totalPrice = computed(() => {
	const price = Number(course.value.price) || 0
	return (price * students.value.length).toFixed(2)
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

const validate = () => {
	for (let i = 0; i < students.value.length; i++) {
		const s = students.value[i]
		const required = [
			{ field: s.name, name: '姓名' },
			{ field: s.height, name: '身高' },
			{ field: s.school, name: '学校' },
			{ field: s.grade, name: '年级班级' },
			{ field: s.phone, name: '联系电话' },
			{ field: s.idCard, name: '身份证号' }
		]
		for (const r of required) {
			if (!r.field) {
				uni.showToast({ title: `学员${i + 1}的${r.name}不能为空`, icon: 'none' })
				return false
			}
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
	return true
}

const handleSubmit = () => {
	if (!validate()) return

	const orderData = {
		courseId: course.value.courseId,
		students: students.value,
		contact: contact.value,
		totalPrice: totalPrice.value,
		quantity: students.value.length
	}

	uni.setStorageSync('orderData', orderData)
	uni.navigateTo({
		url: `/subpkg/payment/index?courseId=${course.value.courseId}&price=${totalPrice.value}&quantity=${students.value.length}`
	})
}

onMounted(() => {
	const stored = uni.getStorageSync('applyCourse')
	if (stored) course.value = stored
})
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: $bg-page;
	padding-bottom: 140rpx;
}

.course-summary {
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
	height: calc(100vh - 140rpx);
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
	font-size: 36rpx;
	color: $primary;
	margin-right: 12rpx;
}

.add-text {
	font-size: $font-base;
	color: $primary;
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
	font-size: 40rpx;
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
</style>
