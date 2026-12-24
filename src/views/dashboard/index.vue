<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>课程信息管理</span>
        </div>
      </template>

      <div class="filter-container">
        <el-input v-model="queryParams.position" placeholder="请输入查询研学路线" clearable style="width: 180px" @keyup.enter="handleQuery" />
        <el-input v-model="queryParams.name" placeholder="请输入查询课程名称" clearable style="width: 180px" @keyup.enter="handleQuery" />
        <el-input v-model="queryParams.topic" placeholder="请输入查询课程主题" clearable style="width: 180px" @keyup.enter="handleQuery" />
        <el-input v-model="queryParams.student" placeholder="请输入查询学龄段" clearable style="width: 180px" @keyup.enter="handleQuery" />
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
        <el-button type="success" @click="handleAdd">创建</el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-content">
              <div class="expand-header">
                <span>路线规则</span>
                <el-button type="primary" size="small" @click="handleAddRule(row)">录入不同出发地</el-button>
              </div>
              <el-table :data="row.rules || []" border size="small" style="width: 100%">
                <el-table-column prop="id" label="出发批次序号" width="100" />
                <el-table-column prop="departure_location" label="出发地" width="120" />
                <el-table-column label="出发时间" width="120">
                  <template #default="{ row: rule }">
                    {{ rule.departure_time ? formatDate(rule.departure_time) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="价格" width="120">
                  <template #default="{ row: rule }">{{ formatPrice(rule.price) }}</template>
                </el-table-column>
                <el-table-column label="原价" width="120">
                  <template #default="{ row: rule }">{{ formatPrice(rule.original_price) }}</template>
                </el-table-column>
                <el-table-column label="报名截止时间" width="150">
                  <template #default="{ row: rule }">
                    {{ rule.registration_deadline ? formatDateTime(rule.registration_deadline) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="课程开始时间" width="120">
                  <template #default="{ row: rule }">
                    {{ rule.start_time ? formatDate(rule.start_time) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="课程结束时间" width="120">
                  <template #default="{ row: rule }">
                    {{ rule.end_time ? formatDate(rule.end_time) : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="170">
                  <template #default="{ row: rule }">
                    <el-button size="small" type="primary" link @click="handleEditRule(rule, row)">编辑</el-button>
                    <el-popconfirm title="确定删除该路线吗？" @confirm="handleDeleteRule(rule)">
                      <template #reference>
                        <el-button size="small" type="danger" link>删除</el-button>
                      </template>
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="课程ID" width="95" sortable />
        <el-table-column prop="name" label="课程名称" min-width="160" sortable show-overflow-tooltip />
        <el-table-column prop="topic" label="课程主题" min-width="160" sortable show-overflow-tooltip />
        <el-table-column prop="student" label="适合学龄段" width="125" sortable />
        <el-table-column prop="duration_day" label="经历白天数" width="110" sortable />
        <el-table-column prop="duration_night" label="经历夜晚数" width="110" sortable />
        <el-table-column prop="weight" label="推荐权重" width="110" sortable />
        <el-table-column prop="position" label="研学路线" sortable />
        <el-table-column label="操作" width="270">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-popconfirm title="确定删除该课程吗？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
            <el-button size="small" type="success" link @click="handleAddRule(row)">录入不同出发地</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isAdd ? '创建课程' : '修改课程'" width="900px" destroy-on-close @close="handleDialogClose">
      <el-form ref="courseFormRef" :model="courseForm" :rules="courseRules" label-width="140px">
        <el-form-item label="课程图片">
          <div>
            <input type="file" accept=".jpg,.png,.jpeg" multiple @change="handleFileChange" class="file-input" />
            <div class="image-preview-list">
              <div v-for="(url, index) in pictureUrls" :key="index" class="image-preview-item">
                <el-image :src="url" style="width: 100px; height: 100px" fit="cover" />
                <el-button type="danger" size="small" circle class="remove-btn" @click="removePicture(index)">X</el-button>
              </div>
            </div>
            <el-button v-if="pictureFiles.length > 0" type="primary" size="small" style="margin-top: 8px" :loading="pictureUploading" @click="uploadPictures">上传图片</el-button>
          </div>
        </el-form-item>
        <el-form-item label="小程序分享图">
          <div>
            <input ref="shareImageInputRef" type="file" accept=".jpg,.png,.jpeg" class="file-input" @change="handleShareImageChange" />
            <div v-if="shareImagePreview" class="image-preview-list" style="margin-top: 8px">
              <div class="image-preview-item">
                <el-image :src="shareImagePreview" style="width: 100px; height: 100px" fit="cover" />
                <el-button type="danger" size="small" circle class="remove-btn" @click="removeShareImage">X</el-button>
              </div>
            </div>
            <div style="margin-top: 6px; color: #999; font-size: 12px; line-height: 1.5">不上传则小程序分享时默认使用课程图片第一张</div>
          </div>
        </el-form-item>
        <el-form-item label="课程名称" prop="name">
          <el-input v-model="courseForm.name" />
        </el-form-item>
        <el-form-item label="课程主题" prop="topic">
          <el-input v-model="courseForm.topic" />
        </el-form-item>
        <el-form-item label="适合学龄段" prop="student">
          <el-input v-model="courseForm.student" />
        </el-form-item>
        <el-form-item label="经历白天数" prop="duration_day">
          <el-input placeholder="请输入经历白天数" v-model="courseForm.duration_day" />
        </el-form-item>
        <el-form-item label="经历夜晚数" prop="duration_night">
          <el-input placeholder="请输入经历夜晚数" v-model="courseForm.duration_night" />
        </el-form-item>
        <el-form-item label="研学路线" prop="position">
          <el-input v-model="courseForm.position" />
        </el-form-item>
        <el-form-item label="推荐权重" prop="weight">
          <el-input placeholder="1000以内正整数" v-model="courseForm.weight" />
        </el-form-item>
        <el-form-item label="课程介绍" prop="introduction">
          <RichEditor v-model="courseForm.introduction" style="width: 100%" />
        </el-form-item>
        <el-form-item label="课程特色" prop="feature">
          <RichEditor v-model="courseForm.feature" style="width: 100%" />
        </el-form-item>
        <el-form-item label="大交通" prop="transport">
          <el-input v-model="courseForm.transport" placeholder="请输入大交通信息" />
        </el-form-item>
        <el-form-item label="地点搜索词" prop="schedule">
          <el-input v-model="courseForm.schedule" />
        </el-form-item>
        <el-form-item label="搜索词设置" prop="home_foreign">
          <el-switch v-model="courseForm.home_foreign" :active-value="1" :inactive-value="0" active-text="国外" inactive-text="国内" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="ruleDialogVisible" :title="isRuleEdit ? '修改路线' : '创建路线'" width="700px" destroy-on-close @close="handleRuleDialogClose">
      <el-form ref="ruleFormRef" :model="ruleForm" label-width="140px">
        <el-form-item label="出发地" prop="departure_location">
          <el-input v-model="ruleForm.departure_location" />
        </el-form-item>
        <el-form-item label="出发时间" prop="departure_time">
          <el-date-picker v-model="ruleForm.departure_time" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input v-model="ruleForm.price" />
        </el-form-item>
        <el-form-item label="原价" prop="original_price">
          <el-input v-model="ruleForm.original_price" />
        </el-form-item>
        <el-form-item label="报名截止时间" prop="registration_deadline">
          <el-date-picker v-model="ruleForm.registration_deadline" type="datetime" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择报名截止时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="课程开始时间" prop="start_time">
          <el-date-picker v-model="ruleForm.start_time" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" placeholder="选择课程开始时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="课程结束时间" prop="end_time">
          <el-date-picker v-model="ruleForm.end_time" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" placeholder="选择课程结束时间" style="width: 100%" />
        </el-form-item>
        <!-- <el-form-item label="领队微信图片">
          <div>
            <input type="file" accept=".jpg,.png,.jpeg" multiple @change="handleRuleFileChange" class="file-input" />
            <div class="image-preview-list">
              <div v-for="(url, index) in rulePictureUrls" :key="index" class="image-preview-item">
                <el-image :src="url" style="width: 100px; height: 100px" fit="cover" />
                <el-button type="danger" size="small" circle class="remove-btn" @click="removeRulePicture(index)">X</el-button>
              </div>
            </div>
            <el-button v-if="rulePictureFiles.length > 0" type="primary" size="small" style="margin-top: 8px" :loading="rulePictureUploading" @click="uploadRulePictures">上传图片</el-button>
          </div>
        </el-form-item> -->
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="ruleSubmitLoading" @click="handleRuleSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="pictureDialogVisible" title="课程图片" width="800px" destroy-on-close>
      <div class="picture-list">
        <el-image
          v-for="(url, index) in currentPictures"
          :key="index"
          :src="getImageUrl(url)"
          :preview-src-list="currentPictures.map(u => getImageUrl(u))"
          :initial-index="index"
          fit="cover"
          class="picture-item"
        />
        <el-empty v-if="currentPictures.length === 0" description="暂无图片" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCourses, createCourse, updateCourse, deleteCourse,
  getCoursePictures, addCoursePictures, deleteCoursePictures,
  getCourseRules, addCourseRules, updateCourseRule, deleteCourseRule,
  getCourseRulePictures, addCourseRulePictures, deleteCourseRulePictures,
} from '@/api/course'
import { uploadImage, getImageUrl } from '@/api/file'
import { formatPrice, formatDateTime, formatDate } from '@/utils/format'
import RichEditor from '@/components/RichEditor.vue'

const loading = ref(false)
const submitLoading = ref(false)
const ruleSubmitLoading = ref(false)
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

const queryParams = reactive({
  position: '',
  name: '',
  topic: '',
  student: '',
})

const dialogVisible = ref(false)
const isAdd = ref(true)
const courseFormRef = ref(null)
const courseForm = reactive({
  id: null, name: '', topic: '', student: '', duration_day: '', duration_night: '',
  position: '', weight: '', introduction: '', feature: '', schedule: '', transport: '', home_foreign: 0,
  share_image_url: '',
})

const courseRules = {
  name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }],
  topic: [{ required: true, message: '请输入课程主题', trigger: 'blur' }],
  student: [{ required: true, message: '请输入适合学龄段', trigger: 'blur' }],
  duration_day: [{ required: true, message: '请输入经历白天数', trigger: 'blur' }],
  duration_night: [{ required: true, message: '请输入经历夜晚数', trigger: 'blur' }],
  position: [{ required: true, message: '请输入研学路线', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入推荐权重', trigger: 'blur' }],
  introduction: [{ required: true, message: '请输入课程介绍', trigger: 'blur' }],
  feature: [{ required: true, message: '请输入课程特色', trigger: 'blur' }],
}

const pictureFiles = ref([])
const pictureUrls = ref([])
const pictureUploading = ref(false)
const pendingPictureUrls = ref([])
const shareImageFile = ref(null)
const shareImagePreview = ref('')
const shareImageInputRef = ref(null)

const ruleDialogVisible = ref(false)
const isRuleEdit = ref(false)
const currentCourseId = ref(null)
const ruleFormRef = ref(null)
const ruleForm = reactive({
  id: null, departure_location: '', departure_time: '',
  price: '', original_price: '', registration_deadline: '',
  start_time: '', end_time: '',
})

const rulePictureFiles = ref([])
const rulePictureUrls = ref([])
const rulePictureUploading = ref(false)
const currentRuleId = ref(null)
const pendingRulePictureUrls = ref([])

const pictureDialogVisible = ref(false)
const currentPictures = ref([])

async function fetchData() {
  loading.value = true
  try {
    const params = { page: page.value, size: size.value }
    if (queryParams.position) params.position = queryParams.position
    if (queryParams.name) params.name = queryParams.name
    if (queryParams.topic) params.topic = queryParams.topic
    if (queryParams.student) params.student = queryParams.student
    const res = await getCourses(params)
    const items = res.data?.items || res.data || []
    const courses = Array.isArray(items) ? items : []
    total.value = res.data?.total ?? courses.length
    for (const course of courses) {
      try {
        const ruleRes = await getCourseRules(course.id)
        course.rules = ruleRes.data || []
      } catch {
        course.rules = []
      }
    }
    tableData.value = courses
  } catch {
    tableData.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleSizeChange() {
  page.value = 1
  fetchData()
}

function handleQuery() {
  page.value = 1
  fetchData()
}

function resetQuery() {
  queryParams.position = ''
  queryParams.name = ''
  queryParams.topic = ''
  queryParams.student = ''
  page.value = 1
  fetchData()
}

function handleAdd() {
  isAdd.value = true
  Object.assign(courseForm, {
    id: null, name: '', topic: '', student: '', duration_day: '', duration_night: '',
    position: '', weight: '', introduction: '', feature: '', schedule: '', transport: '', home_foreign: 0,
    share_image_url: '',
  })
  pictureFiles.value = []
  pictureUrls.value = []
  pendingPictureUrls.value = []
  shareImageFile.value = null
  shareImagePreview.value = ''
  if (shareImageInputRef.value) shareImageInputRef.value.value = ''
  dialogVisible.value = true
}

async function handleEdit(row) {
  isAdd.value = false
  Object.assign(courseForm, {
    id: row.id, name: row.name || '', topic: row.topic || '', student: row.student || '',
    duration_day: row.duration_day || '', duration_night: row.duration_night || '',
    position: row.position || '', weight: row.weight || '',
    introduction: row.introduction || '', feature: row.feature || '',
    schedule: row.schedule || '', transport: row.transport || '', home_foreign: row.home_foreign || 0,
    share_image_url: row.share_image_url || '',
  })
  dialogVisible.value = true
  pictureFiles.value = []
  pictureUrls.value = []
  pendingPictureUrls.value = []
  shareImageFile.value = null
  shareImagePreview.value = row.share_image_url ? getImageUrl(row.share_image_url) : ''
  if (shareImageInputRef.value) shareImageInputRef.value.value = ''
  pictureUploading.value = true
  try {
    const res = await getCoursePictures(row.id)
    pictureUrls.value = (res.data || []).map(u => getImageUrl(u))
  } catch {
    pictureUrls.value = []
  } finally {
    pictureUploading.value = false
  }
}

function handleDialogClose() {
  pictureFiles.value = []
  pictureUrls.value = []
  pendingPictureUrls.value = []
  shareImageFile.value = null
  shareImagePreview.value = ''
  if (shareImageInputRef.value) shareImageInputRef.value.value = ''
}

function handleFileChange(e) {
  pictureFiles.value = []
  pictureUrls.value = []
  for (let i = 0; i < e.target.files.length; i++) {
    pictureFiles.value.push(e.target.files[i])
    pictureUrls.value.push(URL.createObjectURL(e.target.files[i]))
  }
}

function handleShareImageChange(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  shareImageFile.value = file
  shareImagePreview.value = URL.createObjectURL(file)
}

function removeShareImage() {
  shareImageFile.value = null
  shareImagePreview.value = ''
  courseForm.share_image_url = ''
  if (shareImageInputRef.value) shareImageInputRef.value.value = ''
}

async function uploadShareImageIfNeeded() {
  if (!shareImageFile.value) return courseForm.share_image_url || ''
  const res = await uploadImage(shareImageFile.value)
  if (res.code === 200 && res.data) {
    return res.data
  }
  throw new Error(res.message || '分享图上传失败')
}

function removePicture(index) {
  const removed = pictureUrls.value[index]
  if (removed && removed.startsWith('blob:')) {
    pictureFiles.value.splice(index, 1)
    pictureUrls.value.splice(index, 1)
    return
  }
  const raw = getRawUrl(removed)
  if (raw) {
    pendingPictureUrls.value = pendingPictureUrls.value.filter(u => u !== raw)
    if (courseForm.id) {
      try {
        deleteCoursePictures(courseForm.id, [raw])
      } catch { /* 忽略删除失败 */ }
    }
  }
  pictureUrls.value.splice(index, 1)
}

function getRawUrl(url) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  const m = url.match(/url=([^&]*)/)
  if (m) {
    try { return decodeURIComponent(m[1]) } catch { return m[1] }
  }
  return url
}

async function uploadPictures() {
  pictureUploading.value = true
  try {
    const rawUrls = []
    for (const file of pictureFiles.value) {
      const res = await uploadImage(file)
      if (res.code === 200 && res.data) {
        rawUrls.push(res.data)
      }
    }
    if (rawUrls.length > 0) {
      pendingPictureUrls.value.push(...rawUrls)
      pictureUrls.value = [
        ...pictureUrls.value.filter(u => !u.startsWith('blob:') && !rawUrls.includes(getRawUrl(u))),
        ...rawUrls.map(u => getImageUrl(u)),
      ]
      pictureFiles.value = []
      if (courseForm.id) {
        await addCoursePictures(courseForm.id, rawUrls)
        pendingPictureUrls.value = pendingPictureUrls.value.filter(u => !rawUrls.includes(u))
      }
    }
    ElMessage.success('图片上传成功')
    pictureFiles.value = []
  } catch {
    ElMessage.error('图片上传失败')
  } finally {
    pictureUploading.value = false
  }
}

async function handleSubmit() {
  const formEl = courseFormRef.value
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      const data = { ...courseForm }
      data.share_image_url = await uploadShareImageIfNeeded()
      let courseId = courseForm.id
      if (isAdd.value) {
        const { id, ...createData } = data
        const res = await createCourse(createData)
        courseId = res.data?.id || courseForm.id
        ElMessage.success('创建成功')
        page.value = 1
      } else {
        await updateCourse(courseForm.id, data)
        ElMessage.success('更新成功')
      }
      if (courseId && pendingPictureUrls.value.length > 0) {
        await addCoursePictures(courseId, pendingPictureUrls.value)
        pendingPictureUrls.value = []
      }
      dialogVisible.value = false
      fetchData()
      if (isAdd.value && courseId) {
        await nextTick()
        try {
          await ElMessageBox.confirm('课程创建成功，是否现在录入不同出发地？', '提示', {
            confirmButtonText: '去录入',
            cancelButtonText: '稍后',
            type: 'success',
          })
          handleAddRule({ id: courseId })
        } catch {
          // 用户选择稍后录入
        }
      }
    } catch (err) {
      ElMessage.error(err.message || '操作失败')
    } finally {
      submitLoading.value = false
    }
  })
}

async function handleDelete(row) {
  try {
    await deleteCourse(row.id)
    ElMessage.success('删除成功')
    if (tableData.value.length === 1 && page.value > 1) page.value -= 1
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  }
}

function handleAddRule(course) {
  isRuleEdit.value = false
  currentCourseId.value = course.id
  currentRuleId.value = null
  Object.assign(ruleForm, {
    id: null, departure_location: '', departure_time: '',
    price: '', original_price: '', registration_deadline: '',
    start_time: '', end_time: '',
  })
  rulePictureFiles.value = []
  rulePictureUrls.value = []
  pendingRulePictureUrls.value = []
  ruleDialogVisible.value = true
}

async function handleEditRule(rule, course) {
  isRuleEdit.value = true
  currentCourseId.value = course.id
  currentRuleId.value = rule.id
  Object.assign(ruleForm, {
    id: rule.id,
    departure_location: rule.departure_location || '',
    departure_time: rule.departure_time || '',
    price: rule.price || '',
    original_price: rule.original_price || '',
    registration_deadline: rule.registration_deadline || '',
    start_time: rule.start_time || '',
    end_time: rule.end_time || '',
  })
  rulePictureFiles.value = []
  rulePictureUrls.value = []
  pendingRulePictureUrls.value = []
  ruleDialogVisible.value = true
  rulePictureUploading.value = true
  try {
    const res = await getCourseRulePictures(rule.id)
    rulePictureUrls.value = (res.data || []).map(u => getImageUrl(u))
  } catch {
    rulePictureUrls.value = []
  } finally {
    rulePictureUploading.value = false
  }
}

function handleRuleDialogClose() {
  rulePictureFiles.value = []
  rulePictureUrls.value = []
  pendingRulePictureUrls.value = []
}

function handleRuleFileChange(e) {
  rulePictureFiles.value = []
  rulePictureUrls.value = []
  for (let i = 0; i < e.target.files.length; i++) {
    rulePictureFiles.value.push(e.target.files[i])
    rulePictureUrls.value.push(URL.createObjectURL(e.target.files[i]))
  }
}

function removeRulePicture(index) {
  const removed = rulePictureUrls.value[index]
  if (removed && removed.startsWith('blob:')) {
    rulePictureFiles.value.splice(index, 1)
    rulePictureUrls.value.splice(index, 1)
    return
  }
  const raw = getRawUrl(removed)
  if (raw) {
    pendingRulePictureUrls.value = pendingRulePictureUrls.value.filter(u => u !== raw)
    if (currentRuleId.value) {
      try {
        deleteCourseRulePictures(currentRuleId.value, [raw])
      } catch { /* 忽略删除失败 */ }
    }
  }
  rulePictureUrls.value.splice(index, 1)
}

async function uploadRulePictures() {
  rulePictureUploading.value = true
  try {
    const rawUrls = []
    for (const file of rulePictureFiles.value) {
      const res = await uploadImage(file)
      if (res.code === 200 && res.data) {
        rawUrls.push(res.data)
      }
    }
    if (rawUrls.length > 0) {
      pendingRulePictureUrls.value.push(...rawUrls)
      rulePictureUrls.value = [
        ...rulePictureUrls.value.filter(u => !u.startsWith('blob:') && !rawUrls.includes(getRawUrl(u))),
        ...rawUrls.map(u => getImageUrl(u)),
      ]
      rulePictureFiles.value = []
      if (currentRuleId.value) {
        await addCourseRulePictures(currentRuleId.value, rawUrls)
        pendingRulePictureUrls.value = pendingRulePictureUrls.value.filter(u => !rawUrls.includes(u))
      }
    }
    ElMessage.success('领队微信图片上传成功')
    rulePictureFiles.value = []
  } catch {
    ElMessage.error('图片上传失败')
  } finally {
    rulePictureUploading.value = false
  }
}

async function handleRuleSubmit() {
  ruleSubmitLoading.value = true
  try {
    const data = { ...ruleForm, course_id: currentCourseId.value }
    if (!data.registration_deadline) delete data.registration_deadline
    if (!data.start_time) delete data.start_time
    if (!data.end_time) delete data.end_time
    let ruleId = ruleForm.id
    if (isRuleEdit.value) {
      await updateCourseRule(ruleForm.id, data)
      ElMessage.success('更新成功')
    } else {
      const res = await addCourseRules([data])
      ruleId = res.data?.[0] || ruleForm.id
      ElMessage.success('创建成功')
    }
    if (ruleId && pendingRulePictureUrls.value.length > 0) {
      await addCourseRulePictures(ruleId, pendingRulePictureUrls.value)
      pendingRulePictureUrls.value = []
    }
    ruleDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '操作失败')
  } finally {
    ruleSubmitLoading.value = false
  }
}

async function handleDeleteRule(rule) {
  try {
    await deleteCourseRule(rule.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  }
}

async function handleViewPictures(course) {
  try {
    const res = await getCoursePictures(course.id)
    currentPictures.value = res.data || []
    pictureDialogVisible.value = true
  } catch {
    currentPictures.value = []
    pictureDialogVisible.value = true
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
}
.expand-content {
  padding: 12px 20px;
}
.expand-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-weight: 600;
  font-size: 14px;
  color: #303133;
  padding-left: 8px;
  border-left: 3px solid #409eff;
}
.picture-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.picture-item {
  width: 120px;
  height: 120px;
  border-radius: 6px;
  border: 1px solid #ebeef5;
  overflow: hidden;
}
.file-input {
  margin-bottom: 8px;
}

@media (max-width: 768px) {
  .expand-content {
    padding: 10px 8px;
  }

  .expand-header {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>
