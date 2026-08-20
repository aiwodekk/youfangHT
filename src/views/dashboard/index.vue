<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>课程信息管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 新增课程
          </el-button>
        </div>
      </template>

      <div class="filter-container">
        <el-input v-model="queryParams.name" placeholder="课程名称" clearable style="width: 180px" @keyup.enter="fetchData" />
        <el-input v-model="queryParams.topic" placeholder="课程主题" clearable style="width: 180px" @keyup.enter="fetchData" />
        <el-button type="primary" @click="fetchData">
          <el-icon><Search /></el-icon> 搜索
        </el-button>
        <el-button @click="resetQuery">
          <el-icon><Refresh /></el-icon> 重置
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-content">
              <div class="expand-header">
                <span>路线规则</span>
                <el-button type="primary" size="small" @click="handleAddRule(row)">
                  <el-icon><Plus /></el-icon> 新增规则
                </el-button>
              </div>
              <el-table :data="row.rules || []" border size="small" style="width: 100%">
                <el-table-column prop="departure_location" label="出发地" min-width="120" />
                <el-table-column prop="departure_time" label="出发时间" min-width="120" />
                <el-table-column prop="start_time" label="开始时间" min-width="120" />
                <el-table-column prop="end_time" label="结束时间" min-width="120" />
                <el-table-column prop="registration_deadline" label="报名截止" min-width="120" />
                <el-table-column label="个人价(元)" min-width="100">
                  <template #default="{ row: rule }">{{ formatPrice(rule.individual_price) }}</template>
                </el-table-column>
                <el-table-column label="团购价(元)" min-width="100">
                  <template #default="{ row: rule }">{{ formatPrice(rule.group_price) }}</template>
                </el-table-column>
                <el-table-column label="操作" width="180" fixed="right">
                  <template #default="{ row: rule }">
                    <el-button size="small" type="primary" link @click="handleEditRule(rule, row)">编辑</el-button>
                    <el-button size="small" type="primary" link @click="handleViewRulePictures(rule)">图片</el-button>
                    <el-popconfirm title="确定删除?" @confirm="handleDeleteRule(rule)">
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
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="课程名称" min-width="150" />
        <el-table-column prop="topic" label="课程主题" min-width="120" />
        <el-table-column prop="age_group" label="适龄群体" min-width="100" />
        <el-table-column prop="duration" label="持续时间" min-width="100" />
        <el-table-column prop="route" label="路线" min-width="120" />
        <el-table-column prop="weight" label="权重" width="80" />
        <el-table-column label="课程图片" min-width="100">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleViewPictures(row)">查看图片</el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-popconfirm title="确定删除?" @confirm="handleDelete(row)">
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" destroy-on-close>
      <el-form ref="courseFormRef" :model="courseForm" :rules="courseRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="课程名称" prop="name">
              <el-input v-model="courseForm.name" placeholder="请输入课程名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="课程主题" prop="topic">
              <el-input v-model="courseForm.topic" placeholder="请输入课程主题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="适龄群体" prop="age_group">
              <el-input v-model="courseForm.age_group" placeholder="如：6-12岁" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="持续时间" prop="duration">
              <el-input v-model="courseForm.duration" placeholder="如：3天2夜" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="路线" prop="route">
              <el-input v-model="courseForm.route" placeholder="请输入路线" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="权重" prop="weight">
              <el-input-number v-model="courseForm.weight" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="课程介绍">
              <el-input v-model="courseForm.introduction" type="textarea" :rows="3" placeholder="请输入课程介绍" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="课程特色">
              <el-input v-model="courseForm.features" type="textarea" :rows="3" placeholder="请输入课程特色" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="ruleDialogVisible" :title="ruleDialogTitle" width="700px" destroy-on-close>
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="ruleFormRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出发地" prop="departure_location">
              <el-input v-model="ruleForm.departure_location" placeholder="请输入出发地" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出发时间" prop="departure_time">
              <el-input v-model="ruleForm.departure_time" placeholder="如：08:00" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始时间" prop="start_time">
              <el-input v-model="ruleForm.start_time" placeholder="如：2024-07-01" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="end_time">
              <el-input v-model="ruleForm.end_time" placeholder="如：2024-07-03" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报名截止" prop="registration_deadline">
              <el-input v-model="ruleForm.registration_deadline" placeholder="如：2024-06-25" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="个人价(分)" prop="individual_price">
              <el-input-number v-model="ruleForm.individual_price" :min="0" :max="99999999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="团购价(分)" prop="group_price">
              <el-input-number v-model="ruleForm.group_price" :min="0" :max="99999999" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="微信提示">
              <el-input v-model="ruleForm.wechat_guide_text" type="textarea" :rows="2" placeholder="微信引导文案" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="ruleDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="ruleSubmitLoading" @click="handleRuleSubmit">确定</el-button>
        </div>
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
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCourses, createCourse, updateCourse, deleteCourse,
  getCoursePictures, addCoursePictures, deleteCoursePictures,
  getCourseRules, addCourseRules, updateCourseRule, deleteCourseRule,
  getCourseRulePictures, addCourseRulePictures, deleteCourseRulePictures,
} from '@/api/course'
import { getImageUrl } from '@/api/file'
import { formatPrice } from '@/utils/format'

const loading = ref(false)
const submitLoading = ref(false)
const ruleSubmitLoading = ref(false)
const tableData = ref([])
const total = ref(0)

const queryParams = reactive({
  name: '',
  topic: '',
  page: 1,
  size: 10,
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增课程')
const isEdit = ref(false)

const courseFormRef = ref(null)
const courseForm = reactive({
  id: null,
  name: '',
  topic: '',
  age_group: '',
  duration: '',
  route: '',
  weight: 0,
  introduction: '',
  features: '',
})

const courseRules = {
  name: [{ required: true, message: '请输入课程名称', trigger: 'blur' }],
  topic: [{ required: true, message: '请输入课程主题', trigger: 'blur' }],
}

const ruleDialogVisible = ref(false)
const ruleDialogTitle = ref('新增规则')
const isRuleEdit = ref(false)
const currentCourseId = ref(null)

const ruleFormRef = ref(null)
const ruleForm = reactive({
  id: null,
  departure_location: '',
  departure_time: '',
  start_time: '',
  end_time: '',
  registration_deadline: '',
  individual_price: 0,
  group_price: 0,
  wechat_guide_text: '',
})

const ruleFormRules = {
  departure_location: [{ required: true, message: '请输入出发地', trigger: 'blur' }],
  departure_time: [{ required: true, message: '请输入出发时间', trigger: 'blur' }],
}

const pictureDialogVisible = ref(false)
const currentPictures = ref([])

async function fetchData() {
  loading.value = true
  try {
    const res = await getCourses(queryParams)
    const items = res.data?.items || res.data || []
    total.value = res.data?.total || items.length
    const courses = Array.isArray(items) ? items : []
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
  } finally {
    loading.value = false
  }
}

function resetQuery() {
  queryParams.name = ''
  queryParams.topic = ''
  queryParams.page = 1
  fetchData()
}

function handleAdd() {
  isEdit.value = false
  dialogTitle.value = '新增课程'
  Object.assign(courseForm, {
    id: null, name: '', topic: '', age_group: '', duration: '',
    route: '', weight: 0, introduction: '', features: '',
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  isEdit.value = true
  dialogTitle.value = '编辑课程'
  Object.assign(courseForm, {
    id: row.id,
    name: row.name,
    topic: row.topic,
    age_group: row.age_group,
    duration: row.duration,
    route: row.route,
    weight: row.weight || 0,
    introduction: row.introduction || '',
    features: row.features || '',
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  const formEl = courseFormRef.value
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      const data = { ...courseForm }
      if (isEdit.value) {
        await updateCourse(courseForm.id, data)
        ElMessage.success('更新成功')
      } else {
        const { id, ...createData } = data
        await createCourse(createData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      fetchData()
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
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  }
}

function handleAddRule(course) {
  isRuleEdit.value = false
  ruleDialogTitle.value = '新增规则'
  currentCourseId.value = course.id
  Object.assign(ruleForm, {
    id: null, departure_location: '', departure_time: '', start_time: '',
    end_time: '', registration_deadline: '', individual_price: 0, group_price: 0,
    wechat_guide_text: '',
  })
  ruleDialogVisible.value = true
}

function handleEditRule(rule, course) {
  isRuleEdit.value = true
  ruleDialogTitle.value = '编辑规则'
  currentCourseId.value = course.id
  Object.assign(ruleForm, {
    id: rule.id,
    departure_location: rule.departure_location,
    departure_time: rule.departure_time,
    start_time: rule.start_time,
    end_time: rule.end_time,
    registration_deadline: rule.registration_deadline,
    individual_price: rule.individual_price || 0,
    group_price: rule.group_price || 0,
    wechat_guide_text: rule.wechat_guide_text || '',
  })
  ruleDialogVisible.value = true
}

async function handleRuleSubmit() {
  const formEl = ruleFormRef.value
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (!valid) return
    ruleSubmitLoading.value = true
    try {
      const data = {
        ...ruleForm,
        course_id: currentCourseId.value,
      }
      if (isRuleEdit.value) {
        await updateCourseRule(ruleForm.id, data)
        ElMessage.success('更新成功')
      } else {
        await addCourseRules([data])
        ElMessage.success('创建成功')
      }
      ruleDialogVisible.value = false
      fetchData()
    } catch (err) {
      ElMessage.error(err.message || '操作失败')
    } finally {
      ruleSubmitLoading.value = false
    }
  })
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

async function handleViewRulePictures(rule) {
  try {
    const res = await getCourseRulePictures(rule.id)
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
}

.expand-content {
  padding: 10px 20px;
}

.expand-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-weight: bold;
}

.picture-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.picture-item {
  width: 120px;
  height: 120px;
  border-radius: 4px;
  border: 1px solid #eee;
}
</style>
