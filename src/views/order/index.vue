<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon> 导出Excel
            </el-button>
            <el-button type="warning" @click="handleRefreshAll">
              <el-icon><Refresh /></el-icon> 刷新支付数据
            </el-button>
          </div>
        </div>
      </template>

      <div class="filter-container">
        <el-input v-model="queryParams.student_name" placeholder="学生姓名" clearable style="width: 140px" @keyup.enter="fetchData" />
        <el-input v-model="queryParams.personal_school" placeholder="学校" clearable style="width: 140px" @keyup.enter="fetchData" />
        <el-input v-model="queryParams.course_id" placeholder="课程ID" clearable style="width: 100px" @keyup.enter="fetchData" />
        <el-select v-model="queryParams.status" placeholder="订单状态" clearable style="width: 130px" @change="fetchData">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="queryParams.on_off" placeholder="线上线下" clearable style="width: 120px" @change="fetchData">
          <el-option label="线上" :value="0" />
          <el-option label="线下" :value="1" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 260px"
          @change="handleDateChange"
        />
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
              <el-tabs v-model="expandTab">
                <el-tab-pane label="学生信息" name="students">
                  <el-table :data="row.students || []" border size="small">
                    <el-table-column prop="name" label="姓名" min-width="80" />
                    <el-table-column prop="gender" label="性别" width="60" />
                    <el-table-column prop="height" label="身高" width="60" />
                    <el-table-column prop="cloth_size" label="尺码" width="60" />
                    <el-table-column prop="birthday" label="生日" width="100" />
                    <el-table-column prop="grade" label="年级" width="80" />
                    <el-table-column prop="class_name" label="班级" width="80" />
                    <el-table-column prop="ethnicity" label="民族" width="60" />
                    <el-table-column prop="phone" label="电话" min-width="110" />
                    <el-table-column prop="school" label="学校" min-width="100" />
                    <el-table-column prop="health" label="健康状况" min-width="100" />
                    <el-table-column label="过敏史" min-width="100">
                      <template #default="{ row: s }">{{ s.allergy || '无' }}</template>
                    </el-table-column>
                    <el-table-column prop="discount" label="折扣" width="70" />
                    <el-table-column label="操作" width="80">
                      <template #default="{ row: student }">
                        <el-button size="small" type="primary" link @click="handleEditStudent(student, row)">编辑</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
                <el-tab-pane label="监护人信息" name="guardians">
                  <el-table :data="row.guardians || []" border size="small">
                    <el-table-column prop="relationship" label="关系" width="80" />
                    <el-table-column prop="phone" label="电话" min-width="110" />
                    <el-table-column prop="id_type" label="证件类型" width="100" />
                    <el-table-column prop="id_card" label="证件号" min-width="160" />
                    <el-table-column label="操作" width="80">
                      <template #default="{ row: guardian }">
                        <el-button size="small" type="primary" link @click="handleEditGuardian(guardian, row)">编辑</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
              </el-tabs>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="订单号" min-width="180" />
        <el-table-column prop="student_name" label="学生姓名" min-width="80" />
        <el-table-column prop="course_name" label="课程" min-width="120" />
        <el-table-column prop="course_rule_info" label="路线规则" min-width="140" />
        <el-table-column label="原价(元)" min-width="90">
          <template #default="{ row }">{{ formatPrice(row.original_price) }}</template>
        </el-table-column>
        <el-table-column label="折扣价(元)" min-width="90">
          <template #default="{ row }">{{ formatPrice(row.discount_price) }}</template>
        </el-table-column>
        <el-table-column prop="num" label="数量" width="60" />
        <el-table-column prop="personal_school" label="学校" min-width="100" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="线上/下" width="80">
          <template #default="{ row }">{{ row.on_off === 1 ? '线下' : '线上' }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-dropdown trigger="click" @command="(cmd) => handleOrderCommand(cmd, row)">
              <el-button size="small" type="primary" link>
                操作 <el-icon><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="cancel" :disabled="row.status === 0">取消订单</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="studentDialogVisible" title="编辑学生信息" width="700px" destroy-on-close>
      <el-form ref="studentFormRef" :model="studentForm" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名"><el-input v-model="studentForm.name" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select v-model="studentForm.gender" style="width:100%">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身高"><el-input v-model="studentForm.height" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="尺码"><el-input v-model="studentForm.cloth_size" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生日"><el-input v-model="studentForm.birthday" placeholder="YYYY-MM-DD" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年级"><el-input v-model="studentForm.grade" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="班级"><el-input v-model="studentForm.class_name" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="民族"><el-input v-model="studentForm.ethnicity" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电话"><el-input v-model="studentForm.phone" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学校"><el-input v-model="studentForm.school" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="健康状况"><el-input v-model="studentForm.health" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过敏史"><el-input v-model="studentForm.allergy" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="折扣"><el-input v-model="studentForm.discount" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号"><el-input v-model="studentForm.id_card" /></el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="studentDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="studentSubmitLoading" @click="handleStudentSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="guardianDialogVisible" title="编辑监护人信息" width="600px" destroy-on-close>
      <el-form ref="guardianFormRef" :model="guardianForm" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="关系"><el-input v-model="guardianForm.relationship" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电话"><el-input v-model="guardianForm.phone" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证件类型"><el-input v-model="guardianForm.id_type" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证件号"><el-input v-model="guardianForm.id_card" /></el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="guardianDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="guardianSubmitLoading" @click="handleGuardianSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Download, ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveAs } from 'file-saver'
import {
  getOrdersMultiple, getOrdersNum, getOrderStudents, getOrderGuardians,
  updateOrderStudent, updateOrderGuardian, changeOrderStatus,
  exportOrders, updateAll,
} from '@/api/order'
import { formatPrice, orderStatusMap } from '@/utils/format'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const dateRange = ref(null)
const expandTab = ref('students')

const statusOptions = [
  { label: '已取消', value: 0 },
  { label: '待处理', value: 1 },
  { label: '待支付', value: 2 },
  { label: '已支付', value: 3 },
  { label: '退款中', value: 4 },
  { label: '其他', value: 5 },
]

const queryParams = reactive({
  student_name: '',
  personal_school: '',
  course_id: '',
  course_rule_id: '',
  status: '',
  on_off: '',
  time_create: '',
  education: '',
  page: 1,
  size: 10,
})

const studentDialogVisible = ref(false)
const studentSubmitLoading = ref(false)
const studentFormRef = ref(null)
const studentForm = reactive({
  id: null,
  name: '',
  gender: '',
  height: '',
  cloth_size: '',
  birthday: '',
  grade: '',
  class_name: '',
  ethnicity: '',
  phone: '',
  school: '',
  health: '',
  allergy: '',
  discount: '',
  id_card: '',
})
const currentOrderCode = ref('')

const guardianDialogVisible = ref(false)
const guardianSubmitLoading = ref(false)
const guardianFormRef = ref(null)
const guardianForm = reactive({
  id: null,
  relationship: '',
  phone: '',
  id_type: '',
  id_card: '',
})

function getStatusLabel(status) {
  return orderStatusMap[status]?.label || '未知'
}

function getStatusType(status) {
  return orderStatusMap[status]?.type || 'info'
}

function handleDateChange(val) {
  if (val) {
    queryParams.time_create = `${val[0]},${val[1]}`
  } else {
    queryParams.time_create = ''
  }
}

async function fetchData() {
  loading.value = true
  try {
    const params = { ...queryParams }
    if (!params.status && params.status !== 0) delete params.status
    if (!params.on_off && params.on_off !== 0) delete params.on_off
    if (!params.student_name) delete params.student_name
    if (!params.personal_school) delete params.personal_school
    if (!params.course_id) delete params.course_id
    if (!params.time_create) delete params.time_create

    const res = await getOrdersMultiple(params)
    const items = res.data?.items || res.data || []
    total.value = res.data?.total || items.length

    const orders = Array.isArray(items) ? items : []
    for (const order of orders) {
      try {
        const [studentsRes, guardiansRes] = await Promise.all([
          getOrderStudents(order.code),
          getOrderGuardians(order.code),
        ])
        order.students = studentsRes.data || []
        order.guardians = guardiansRes.data || []
      } catch {
        order.students = []
        order.guardians = []
      }
    }
    tableData.value = orders
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function resetQuery() {
  Object.assign(queryParams, {
    student_name: '', personal_school: '', course_id: '', course_rule_id: '',
    status: '', on_off: '', time_create: '', education: '', page: 1, size: 10,
  })
  dateRange.value = null
  fetchData()
}

function handleEditStudent(student, order) {
  currentOrderCode.value = order.code
  Object.assign(studentForm, {
    id: student.id,
    name: student.name || '',
    gender: student.gender || '',
    height: student.height || '',
    cloth_size: student.cloth_size || '',
    birthday: student.birthday || '',
    grade: student.grade || '',
    class_name: student.class_name || '',
    ethnicity: student.ethnicity || '',
    phone: student.phone || '',
    school: student.school || '',
    health: student.health || '',
    allergy: student.allergy || '',
    discount: student.discount || '',
    id_card: student.id_card || '',
  })
  studentDialogVisible.value = true
}

async function handleStudentSubmit() {
  studentSubmitLoading.value = true
  try {
    await updateOrderStudent({ ...studentForm })
    ElMessage.success('更新成功')
    studentDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '更新失败')
  } finally {
    studentSubmitLoading.value = false
  }
}

function handleEditGuardian(guardian, order) {
  currentOrderCode.value = order.code
  Object.assign(guardianForm, {
    id: guardian.id,
    relationship: guardian.relationship || '',
    phone: guardian.phone || '',
    id_type: guardian.id_type || '',
    id_card: guardian.id_card || '',
  })
  guardianDialogVisible.value = true
}

async function handleGuardianSubmit() {
  guardianSubmitLoading.value = true
  try {
    await updateOrderGuardian({ ...guardianForm })
    ElMessage.success('更新成功')
    guardianDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '更新失败')
  } finally {
    guardianSubmitLoading.value = false
  }
}

async function handleOrderCommand(command, row) {
  if (command === 'cancel') {
    try {
      await ElMessageBox.confirm('确定要取消此订单吗？', '提示', { type: 'warning' })
      await changeOrderStatus({ code: row.code, status: 0 })
      ElMessage.success('订单已取消')
      fetchData()
    } catch {}
  }
}

async function handleExport() {
  try {
    const params = {
      status: queryParams.status,
      course_id: queryParams.course_id,
      personal_school: queryParams.personal_school,
      filename: '订单导出',
    }
    const res = await exportOrders(params)
    const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    saveAs(blob, `订单_${new Date().toISOString().slice(0, 10)}.xlsx`)
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  }
}

async function handleRefreshAll() {
  try {
    await ElMessageBox.confirm('确定要刷新所有支付数据吗？', '提示', { type: 'warning' })
    await updateAll()
    ElMessage.success('刷新成功')
    fetchData()
  } catch {}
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
</style>
