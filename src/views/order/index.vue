<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单信息管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="getOrders">显示所有</el-button>
            <!-- <el-button @click="exportDialogVisible = true">导出数据库表</el-button> -->
            <el-button @click="multiExportDialogVisible = true">多条件导出数据表</el-button>
            <el-button @click="offlineDialogVisible = true">上传线下订单</el-button>
          </div>
        </div>
      </template>

      <div class="filter-container">
        <span class="filter-label">学生姓名</span>
        <el-input v-model="filters.name" placeholder="请输入学生姓名" clearable style="width: 150px" />
        <span class="filter-label">学校</span>
        <el-input v-model="filters.education" placeholder="请输入学校名称" clearable style="width: 150px" />
        <span class="filter-label">课程ID</span>
        <el-input v-model="filters.courseId" placeholder="请输入课程编号" clearable style="width: 120px" />
        <span class="filter-label">路线ID</span>
        <el-input v-model="filters.courseRuleId" placeholder="请输入路线编号" clearable style="width: 120px" />
        <span class="filter-label">日期</span>
        <el-date-picker v-model="filters.date" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 160px" />
        <span class="filter-label">订单状态</span>
        <el-select v-model="filters.status" placeholder="请选择" clearable style="width: 130px">
          <el-option label="已取消" :value="0" />
          <el-option label="商家拒绝" :value="1" />
          <el-option label="待支付" :value="2" />
          <el-option label="已支付" :value="3" />
          <el-option label="待退款" :value="4" />
          <el-option label="其他" :value="5" />
          <el-option label="已退款" :value="6" />
        </el-select>
        <span class="filter-label">线上/线下</span>
        <el-select v-model="filters.onOff" placeholder="请选择" clearable style="width: 110px">
          <el-option label="线上" :value="0" />
          <el-option label="线下" :value="1" />
        </el-select>
        <span class="filter-label">报名渠道</span>
        <el-select v-model="filters.personalSchool" placeholder="请选择" clearable style="width: 110px">
          <el-option label="个人" :value="0" />
          <el-option label="学校" :value="1" />
        </el-select>
        <el-button type="primary" @click="searchOrders">查询</el-button>
        <el-button @click="getOrders">重置</el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-section">
              <div class="expand-title">学生信息</div>
              <el-table :data="row.studentData || []" border size="small" style="width: 100%">
                <el-table-column prop="id" label="id" width="60" />
                <el-table-column prop="name" label="姓名" width="80" />
                <el-table-column prop="height" label="身高" width="60" />
                <el-table-column prop="weight" label="体重" width="60" />
                <el-table-column prop="gender" label="性别" width="40" />
                <el-table-column prop="cloth" label="衣服尺码" width="80" />
                <el-table-column prop="grade" label="年级" width="60" />
                <el-table-column prop="classes" label="班级" width="60" />
                <el-table-column prop="mobile" label="手机号码" width="120" />
                <el-table-column prop="id_card" label="身份证号" width="175" />
                <el-table-column prop="health_status" label="健康情况" width="90">
                  <template #default="{ row }">{{ row.health_status === 2 ? '其他' : row.health_status }}</template>
                </el-table-column>
                <el-table-column prop="health_desc" label="健康情况说明" min-width="120">
                  <template #default="{ row }">
                    <span v-if="row.health_status === 2">{{ row.health_desc || '' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="education" label="学校" min-width="100" />
                <el-table-column prop="allergy" label="过敏史" min-width="100" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row: student }">
                    <el-button size="small" type="primary" link @click="handleEditStudent(student, row)">编辑</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="expand-title" style="margin-top: 12px">陪同人信息</div>
              <el-table :data="row.guardianData || []" border size="small" style="width: 100%">
                <el-table-column prop="id" label="id" width="60" />
                <el-table-column prop="name" label="姓名" width="80" />
                <el-table-column prop="role" label="关系" width="60" />
                <el-table-column prop="mobile" label="手机号码" width="120" />
                <el-table-column prop="id_card" label="身份证号" width="175" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row: guardian }">
                    <el-button size="small" type="primary" link @click="handleEditGuardian(guardian, row)">编辑</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="expand-title" style="margin-top: 12px">行前告知书签名</div>
              <div class="signature-box">
                <el-image
                  v-if="row.signature_url"
                  :src="getImageUrl(row.signature_url)"
                  fit="contain"
                  style="width: 220px; height: 120px; border: 1px solid #ebeef5; border-radius: 4px; cursor: zoom-in"
                  @click="previewSignature(row.signature_url)"
                />
                <el-tag v-else type="info">未签名</el-tag>
                <el-button size="small" @click="openSignatureHistory(row)">签名历史</el-button>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="订单id" width="95" sortable />
        <el-table-column prop="course_id" label="课程ID" width="90" sortable />
        <el-table-column prop="course_rule_id" label="路线ID" width="90" sortable />
        <el-table-column prop="user_id" label="用户ID" width="90" sortable />
        <el-table-column prop="original_price" label="订单价格" sortable />
        <el-table-column prop="num" label="购买数量" width="90" sortable />
        <el-table-column label="订单创建时间" width="180">
          <template #default="{ row }">{{ row.create_time ? formatDateTime(row.create_time) : '-' }}</template>
        </el-table-column>
        <el-table-column label="支付时间" width="160">
          <template #default="{ row }">{{ row.pay_time ? formatDateTime(row.pay_time) : '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" width="100" sortable>
          <template #default="{ row }">{{ getStatusText(row.status) }}</template>
        </el-table-column>
        <el-table-column prop="personal_school" label="报名渠道" width="90" sortable>
          <template #default="{ row }">{{ row.personal_school === 1 ? '学校' : '个人' }}</template>
        </el-table-column>
        <el-table-column prop="on_off" label="线上/线下" width="90" sortable>
          <template #default="{ row }">{{ row.on_off === 1 ? '线下' : '线上' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          
          <template #default="{ row }">
            <el-button v-if="row.status === 3" size="small" type="danger" @click="openTerminateDialog(row)">
              强制终止订单并退款
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 30, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="studentDialogVisible" title="修改信息" width="700px" destroy-on-close>
      <el-form :model="studentForm" label-width="100px">
        <el-form-item label="姓名"><el-input v-model="studentForm.name" /></el-form-item>
        <el-form-item label="身高"><el-input v-model="studentForm.height" /></el-form-item>
        <el-form-item label="体重"><el-input v-model="studentForm.weight" /></el-form-item>
        <el-form-item label="衣服尺码"><el-input v-model="studentForm.cloth" /></el-form-item>
        <el-form-item label="年级"><el-input v-model="studentForm.grade" /></el-form-item>
        <el-form-item label="班级"><el-input v-model="studentForm.classes" /></el-form-item>
        <el-form-item label="手机号码"><el-input v-model="studentForm.mobile" /></el-form-item>
        <el-form-item label="身份证号"><el-input v-model="studentForm.id_card" /></el-form-item>
        <el-form-item label="健康情况"><el-input v-model="studentForm.health_status" /></el-form-item>
        <el-form-item v-if="Number(studentForm.health_status) === 2" label="健康情况说明"><el-input v-model="studentForm.health_desc" /></el-form-item>
        <el-form-item label="学校"><el-input v-model="studentForm.education" /></el-form-item>
        <el-form-item label="过敏史"><el-input v-model="studentForm.allergy" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="studentDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="studentSubmitLoading" @click="handleStudentSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="signaturePreviewVisible" title="行前告知书签名" width="60%" align-center>
      <div style="display: flex; justify-content: center; max-height: 70vh; overflow: auto">
        <el-image
          v-if="signaturePreviewUrl"
          :src="signaturePreviewUrl"
          fit="contain"
          style="max-width: 100%; max-height: 68vh; border-radius: 4px"
        />
      </div>
    </el-dialog>

    <el-dialog v-model="signatureHistoryVisible" :title="`签名历史（订单 ${signatureHistoryCode}）`" width="760px" destroy-on-close>
      <div v-loading="signatureHistoryLoading" style="min-height: 120px">
        <el-table v-if="signatureHistoryList.length" :data="signatureHistoryList" border size="small" style="width: 100%">
          <el-table-column prop="version" label="版本" width="70" />
          <el-table-column label="是否最新" width="90">
            <template #default="{ row, $index }">
              <el-tag v-if="$index === 0" type="success" size="small">最新</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="签署时间" width="175">
            <template #default="{ row }">{{ formatDateTime(row.create_time) || '-' }}</template>
          </el-table-column>
          <el-table-column label="签名图片" min-width="220">
            <template #default="{ row }">
              <el-image
                :src="getImageUrl(row.signature_url)"
                fit="contain"
                style="width: 200px; height: 90px; border: 1px solid #ebeef5; border-radius: 4px; cursor: zoom-in"
                @click="previewSignature(row.signature_url)"
              />
            </template>
          </el-table-column>
          <!-- <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button size="small" type="primary" link @click="previewSignature(row.signature_url)">放大</el-button>
            </template>
          </el-table-column> -->
        </el-table>
        <el-empty v-else-if="!signatureHistoryLoading" description="暂无签名记录" :image-size="80" />
      </div>
    </el-dialog>

    <el-dialog v-model="guardianDialogVisible" title="修改信息" width="600px" destroy-on-close>
      <el-form :model="guardianForm" label-width="100px">
        <el-form-item label="姓名"><el-input v-model="guardianForm.name" /></el-form-item>
        <el-form-item label="关系"><el-input v-model="guardianForm.role" /></el-form-item>
        <el-form-item label="手机号码"><el-input v-model="guardianForm.mobile" /></el-form-item>
        <el-form-item label="身份证号"><el-input v-model="guardianForm.id_card" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="guardianDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="guardianSubmitLoading" @click="handleGuardianSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="exportDialogVisible" title="导出数据库表" width="500px">
      <div class="export-link-list">
        <div class="export-link-item" @click="handleExportOrders">
          <el-icon><Document /></el-icon> 订单数据表
        </div>
        <div class="export-link-item" @click="handleExportOrderStudent">
          <el-icon><Document /></el-icon> 订单学生关系数据表
        </div>
        <div class="export-link-item" @click="handleExportOrderGuardian">
          <el-icon><Document /></el-icon> 订单家长关系数据表
        </div>
        <div class="export-link-item" @click="handleExportStudents">
          <el-icon><Document /></el-icon> 学生数据表
        </div>
        <div class="export-link-item" @click="handleExportGuardian">
          <el-icon><Document /></el-icon> 家长数据表
        </div>
      </div>
    </el-dialog>

    <el-dialog v-model="multiExportDialogVisible" title="多条件导出数据表" width="600px">
      <el-form label-width="100px">
        <el-form-item label="学校名称">
          <el-input v-model="exportFilters.education" placeholder="请输入学校名称" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="exportFilters.date" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="课程ID">
          <el-input v-model="exportFilters.courseId" placeholder="请输入课程ID" />
        </el-form-item>
        <el-form-item label="路线ID">
          <el-input v-model="exportFilters.courseRuleId" placeholder="请输入路线ID" />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="exportFilters.status" placeholder="请选择" clearable>
            <el-option label="已取消" :value="0" /><el-option label="待定" :value="1" />
            <el-option label="待支付" :value="2" /><el-option label="已支付" :value="3" />
            <el-option label="已退款" :value="4" /><el-option label="待退款" :value="5" />
            <el-option label="退款记录" :value="6" /><el-option label="商家拒绝记录" :value="7" />
            <el-option label="微信拒绝记录" :value="8" /><el-option label="其他" :value="9" />
          </el-select>
        </el-form-item>
        <el-form-item label="报名渠道">
          <el-select v-model="exportFilters.personalSchool" placeholder="请选择" clearable>
            <el-option label="个人" :value="0" /><el-option label="学校" :value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="doMultiExport">下载数据表</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="offlineDialogVisible" title="上传线下订单" width="500px">
      <div style="margin-bottom: 16px">
        <el-link type="primary" :underline="false" @click="handleDownloadTemplate">
          <el-icon><Download /></el-icon> 下载模板
        </el-link>
      </div>
      <input type="file" accept=".xlsx" class="file-input" @change="handleOfflineUpload" />
    </el-dialog>

    <el-dialog v-model="terminateDialogVisible" title="强制终止订单并退款" width="520px" destroy-on-close>
      <div style="margin-bottom: 12px; font-size: 13px; color: #606266">
        订单号：{{ terminateTarget.code }}，退款金额默认已计算，可按需修改。
      </div>
      <el-form label-width="100px">
        <el-form-item label="退款金额">
          <el-input-number v-model="terminateForm.amount" :min="0" :precision="2" :controls="false" style="width: 100%" />
        </el-form-item>
        <el-form-item label="退款原因">
          <el-input v-model="terminateForm.reason" type="textarea" :rows="3" placeholder="请输入退款原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="terminateDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="terminateSubmitLoading" @click="handleTerminateSubmit">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getOrdersMultiple, getOrdersNum, getOrderStudents, getOrderGuardians,
  getOrderSignatures,
  updateOrderStudent, updateOrderGuardian, changeOrderStatus,
  uploadOfflineOrders, updateAll,
} from '@/api/order'
import { refundAction } from '@/api/refund'
import { downloadBlob } from '@/api/request'
import { formatPrice, formatDateTime } from '@/utils/format'
import { getImageUrl } from '@/api/file'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const signaturePreviewVisible = ref(false)
const signaturePreviewUrl = ref('')

function previewSignature(url) {
  if (!url) return
  signaturePreviewUrl.value = getImageUrl(url)
  signaturePreviewVisible.value = true
}

const signatureHistoryVisible = ref(false)
const signatureHistoryLoading = ref(false)
const signatureHistoryList = ref([])
const signatureHistoryCode = ref('')

async function openSignatureHistory(row) {
  signatureHistoryCode.value = row.code
  signatureHistoryList.value = []
  signatureHistoryVisible.value = true
  signatureHistoryLoading.value = true
  try {
    const res = await getOrderSignatures(row.code)
    signatureHistoryList.value = Array.isArray(res.data) ? res.data : []
  } catch (e) {
    signatureHistoryVisible.value = false
  } finally {
    signatureHistoryLoading.value = false
  }
}

const statusText = ['已取消', '拒绝退款', '待支付', '已支付', '待退款', '其他', '已退款']

const filters = reactive({
  name: '', education: '', courseId: '', courseRuleId: '',
  date: '', status: '', onOff: '', personalSchool: '',
})

const studentDialogVisible = ref(false)
const studentSubmitLoading = ref(false)
const studentForm = reactive({
  id: null, name: '', height: '', weight: '', gender: '', cloth: '',
  grade: '', classes: '', mobile: '', id_card: '',
  health_status: '', health_desc: '', education: '', allergy: '',
})
const currentOrderCode = ref('')

const guardianDialogVisible = ref(false)
const guardianSubmitLoading = ref(false)
const guardianForm = reactive({ id: null, name: '', role: '', mobile: '', id_card: '' })

const exportDialogVisible = ref(false)
const multiExportDialogVisible = ref(false)
const offlineDialogVisible = ref(false)
const terminateDialogVisible = ref(false)
const terminateSubmitLoading = ref(false)
const terminateTarget = reactive({ code: '', id: null })
const terminateForm = reactive({ reason: '强制终止订单并退款', amount: 0 })
const exportFilters = reactive({
  education: '', date: '', courseId: '', courseRuleId: '', status: '', personalSchool: '',
})

function getStatusText(status) {
  return statusText[status] || '未知'
}

function formatTableData(orders) {
  for (const order of orders) {
    if (order.status !== 3 && order.status !== 5) {
      order.canRefund = 1
      order.pay_time = ''
    } else {
      order.canRefund = 0
    }
  }
}

function buildQueryParams() {
  const params = { page: page.value, size: pageSize.value }
  if (filters.name) params.student_name = filters.name
  if (filters.education) params.education = filters.education
  if (filters.courseId) params.course_id = filters.courseId
  if (filters.courseRuleId) params.course_rule_id = filters.courseRuleId
  if (filters.status !== '' && filters.status !== null) params.status = filters.status
  if (filters.onOff !== '' && filters.onOff !== null) params.on_off = filters.onOff
  if (filters.personalSchool !== '' && filters.personalSchool !== null) params.personal_school = filters.personalSchool
  if (filters.date) params.time_create = filters.date
  return params
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getOrdersMultiple(buildQueryParams())
    const items = res.data?.items || res.data || []
    total.value = res.data?.total || items.length
    const orders = Array.isArray(items) ? items : []
    formatTableData(orders)
    await loadStudentsAndGuardians(orders)
    tableData.value = orders
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function handleSizeChange() {
  page.value = 1
  fetchData()
}

async function loadStudentsAndGuardians(orders) {
  for (const order of orders) {
    try {
      const [sRes, gRes] = await Promise.all([
        getOrderStudents(order.code),
        getOrderGuardians(order.code),
      ])
      order.studentData = sRes.data || []
      order.guardianData = gRes.data || []
    } catch {
      order.studentData = []
      order.guardianData = []
    }
  }
}

function getOrders() {
  filters.name = ''
  filters.education = ''
  filters.courseId = ''
  filters.courseRuleId = ''
  filters.date = ''
  filters.status = ''
  filters.onOff = ''
  filters.personalSchool = ''
  page.value = 1
  fetchData()
}

async function searchOrders() {
  page.value = 1
  fetchData()
}

function openTerminateDialog(row) {
  terminateTarget.code = row.code
  terminateTarget.id = row.id
  terminateForm.reason = '强制终止订单并退款'
  terminateForm.amount = row.discount_price || 0
  terminateDialogVisible.value = true
}

async function handleTerminateSubmit() {
  if (terminateForm.amount === null || terminateForm.amount === undefined || terminateForm.amount < 0) {
    ElMessage.warning('请输入正确的退款金额')
    return
  }
  if (!terminateForm.reason) {
    ElMessage.warning('请输入退款原因')
    return
  }
  terminateSubmitLoading.value = true
  try {
    await changeOrderStatus({ code: terminateTarget.code, id: terminateTarget.id, status: 5 })
    await refundAction({
      code: terminateTarget.code,
      reason: terminateForm.reason,
      action: 'y',
      amount: terminateForm.amount,
    })
    ElMessage.success('订单已终止并退款')
    terminateDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '操作失败')
  } finally {
    terminateSubmitLoading.value = false
  }
}

function handleEditStudent(student, order) {
  currentOrderCode.value = order.code
  Object.assign(studentForm, {
    id: student.id, name: student.name || '', height: student.height || '',
    weight: student.weight || '', gender: student.gender || '', cloth: student.cloth || '',
    grade: student.grade || '', classes: student.classes || '',
    mobile: student.mobile || '', id_card: student.id_card || '',
    health_status: student.health_status || '', health_desc: student.health_desc || '',
    education: student.education || '', allergy: student.allergy || '',
  })
  studentDialogVisible.value = true
}

async function handleStudentSubmit() {
  studentSubmitLoading.value = true
  try {
    const param = { ...studentForm, code: currentOrderCode.value }
    await updateOrderStudent(param)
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
    id: guardian.id, name: guardian.name || '', role: guardian.role || '', mobile: guardian.mobile || '',
    id_card: guardian.id_card || '',
  })
  guardianDialogVisible.value = true
}

async function handleGuardianSubmit() {
  guardianSubmitLoading.value = true
  try {
    const param = { ...guardianForm, code: currentOrderCode.value }
    await updateOrderGuardian(param)
    ElMessage.success('更新成功')
    guardianDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '更新失败')
  } finally {
    guardianSubmitLoading.value = false
  }
}

function doMultiExport() {
  const params = new URLSearchParams()
  if (exportFilters.education) params.append('education', exportFilters.education)
  if (exportFilters.courseId) params.append('course_id', exportFilters.courseId)
  if (exportFilters.courseRuleId) params.append('course_rule_id', exportFilters.courseRuleId)
  if (exportFilters.status !== '' && exportFilters.status !== null) params.append('status', exportFilters.status)
  if (exportFilters.personalSchool !== '' && exportFilters.personalSchool !== null) params.append('personal_school', exportFilters.personalSchool)
  if (exportFilters.date) params.append('time_create', Date.parse(exportFilters.date))
  params.append('filename', 'totalorders')
  downloadBlob(`/basic/orders/exportToExcel?${params.toString()}`, 'totalorders.xlsx')
  multiExportDialogVisible.value = false
}

async function handleOfflineUpload(e) {
  const file = e.target.files[0]
  if (!file) return
  const isXlsx = file.name.toLowerCase().endsWith('.xlsx')
  if (!isXlsx) {
    ElMessage.error('请上传 .xlsx 模板文件')
    return
  }
  try {
    const res = await uploadOfflineOrders(file)
    if (res.code === 200) {
      ElMessage.success(res.message || '导入成功')
      offlineDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(res.message || '导入失败')
    }
  } catch (err) {
    ElMessage.error('导入失败: ' + (err.message || '未知错误'))
  } finally {
    e.target.value = ''
  }
}

function handleExportOrders() {
  downloadBlob('/basic/orders/exportTable?table=orders', 'orders.xlsx')
}
function handleExportOrderStudent() {
  downloadBlob('/basic/orders/exportTable?table=order_student', 'order_student.xlsx')
}
function handleExportOrderGuardian() {
  downloadBlob('/basic/orders/exportTable?table=order_guardian', 'order_guardian.xlsx')
}
function handleExportStudents() {
  downloadBlob('/basic/orders/exportTable?table=students', 'students.xlsx')
}
function handleExportGuardian() {
  downloadBlob('/basic/orders/exportTable?table=guardian', 'guardian.xlsx')
}
function handleDownloadTemplate() {
  downloadBlob('/basic/orders/offlineTemplate', 'offline_order_template.xlsx')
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

  .header-actions {
    display: flex;
    gap: 8px;
  }
}

.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 16px;
}

.filter-label {
  font-size: 13px;
  color: #606266;
  white-space: nowrap;
}

.signature-box {
  margin-top: 4px;
  display: flex;
  align-items: flex-end; 
  gap: 12px;
}

.export-link-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.export-link-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    background: #ecf5ff;
    color: #337ecc;
  }
}

.file-input {
  display: block;
  padding: 8px 0;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;

    .header-actions {
      flex-wrap: wrap;

      .el-button {
        flex: 1;
        margin-left: 0;
      }
    }
  }

  .signature-box {
    flex-wrap: wrap;
    align-items: flex-start;
  }
}
</style>
