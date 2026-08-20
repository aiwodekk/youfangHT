<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退款管理</span>
        </div>
      </template>

      <div class="filter-container">
        <span class="filter-label">学生姓名</span>
        <el-input v-model="filters.name" placeholder="请输入学生姓名" clearable style="width: 150px" />
        <span class="filter-label">日期</span>
        <el-date-picker v-model="filters.date" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 160px" />
        <span class="filter-label">商家拒绝时间</span>
        <el-date-picker v-model="filters.rejectTime" type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 160px" />
        <span class="filter-label">退款状态</span>
        <el-select v-model="filters.status" placeholder="请选择" clearable style="width: 130px">
          <el-option label="已取消" :value="0" />
          <el-option label="待定" :value="1" />
          <el-option label="待支付" :value="2" />
          <el-option label="已支付" :value="3" />
          <el-option label="已退款" :value="4" />
          <el-option label="待退款" :value="5" />
          <el-option label="退款记录" :value="6" />
          <el-option label="商家拒绝记录" :value="7" />
          <el-option label="微信拒绝记录" :value="8" />
          <el-option label="其他" :value="9" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">显示所有</el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="expand-section">
              <div class="expand-title">订单信息</div>
              <div class="expand-detail">订单编号: {{ row.code }}</div>
              <div class="expand-title" style="margin-top: 8px">学生信息</div>
              <el-table :data="row.studentData || []" border size="small" style="width: 100%">
                <el-table-column prop="id" label="id" width="60" />
                <el-table-column prop="name" label="姓名" width="80" />
                <el-table-column prop="height" label="身高" width="60" />
                <el-table-column prop="gender" label="性别" width="40" />
                <el-table-column prop="cloth" label="衣服尺码" width="80" />
                <el-table-column prop="birthday" label="生日" width="100" />
                <el-table-column prop="grade" label="年级" width="60" />
                <el-table-column prop="classes" label="班级" width="60" />
                <el-table-column prop="education" label="学校" min-width="100" />
                <el-table-column prop="allergy" label="过敏史" min-width="100" />
              </el-table>
              <div class="expand-title" style="margin-top: 8px">陪同人信息</div>
              <el-table :data="row.guardianData || []" border size="small" style="width: 100%">
                <el-table-column prop="id" label="id" width="60" />
                <el-table-column prop="role" label="关系" width="60" />
                <el-table-column prop="mobile" label="手机号码" width="120" />
                <el-table-column prop="idCard" label="身份证号" width="175" />
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="订单id" width="80" sortable />
        <el-table-column prop="courseId" label="课程id" width="80" sortable />
        <el-table-column prop="userId" label="用户id" width="80" sortable />
        <el-table-column label="学生姓名" width="100">
          <template #default="{ row }">{{ getStudentName(row) }}</template>
        </el-table-column>
        <el-table-column prop="num" label="购买数量" width="90" />
        <el-table-column label="金额" width="90">
          <template #default="{ row }">{{ formatPrice(row.discountPrice) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="退款账单状态" width="120" sortable>
          <template #default="{ row }">{{ getStatusText(row.status) }}</template>
        </el-table-column>
        <el-table-column prop="reason" label="退款原因" min-width="150" />
        <el-table-column prop="refundTime" label="退款时间" width="160" />
        <el-table-column prop="rejectTime" label="商家拒绝时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 5">
              <el-button size="small" type="success" link @click="handleAgree(row)">同意退款</el-button>
              <el-button size="small" type="danger" link @click="handleReject(row)">商家拒绝</el-button>
            </template>
            <template v-else>
              <span class="no-action-text">无待退款订单</span>
            </template>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="agreeDialogVisible" title="同意退款" width="500px" destroy-on-close>
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="退款金额">
          <el-input-number v-model="refundForm.amount" :min="0" :precision="2" style="width: 200px" />
          <span style="margin-left: 10px; color: #999; font-size: 12px">
            建议金额: {{ suggestedAmount }}元
          </span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="agreeDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleAgreeSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rejectDialogVisible" title="商家拒绝" width="500px" destroy-on-close>
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="拒绝原因">
          <el-input v-model="refundForm.reason" type="textarea" :rows="3" placeholder="请输入拒绝原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleRejectSubmit">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getRefundList, refundAction } from '@/api/refund'
import { getOrderStudents, getOrderGuardians } from '@/api/order'
import { formatPrice } from '@/utils/format'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])

const agreeDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const currentRow = ref(null)

const filters = reactive({ name: '', date: '', rejectTime: '', status: '' })

const refundForm = reactive({ amount: 0, reason: '' })

const statusText = ['已取消', '待定', '待支付', '已支付', '已退款', '退款账单（待退款）', '退款账单（已退款）', '退款账单（已拒绝）', '退款账单（已取消）', '其他']

const suggestedAmount = computed(() => {
  if (!currentRow.value) return '0.00'
  return formatPrice(currentRow.value.discountPrice || 0)
})

function getStatusText(status) {
  return statusText[status] || '未知'
}

function getStudentName(row) {
  if (row.studentData && row.studentData.length > 0) {
    return row.studentData.map(s => s.name).join(', ')
  }
  return ''
}

async function fetchData() {
  loading.value = true
  try {
    const res = await getRefundList()
    const items = res.data?.items || res.data || []
    const refunds = Array.isArray(items) ? items : []
    for (const refund of refunds) {
      try {
        const [sRes, gRes] = await Promise.all([
          getOrderStudents(refund.code),
          getOrderGuardians(refund.code),
        ])
        refund.studentData = sRes.data || []
        refund.guardianData = gRes.data || []
      } catch {
        refund.studentData = []
        refund.guardianData = []
      }
    }
    tableData.value = refunds
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {}
    if (filters.name) params.student_name = filters.name
    if (filters.status !== '' && filters.status !== null) params.status = filters.status
    const res = await getRefundList(params)
    const items = res.data?.items || res.data || []
    const refunds = Array.isArray(items) ? items : []
    for (const refund of refunds) {
      try {
        const [sRes, gRes] = await Promise.all([
          getOrderStudents(refund.code),
          getOrderGuardians(refund.code),
        ])
        refund.studentData = sRes.data || []
        refund.guardianData = gRes.data || []
      } catch {
        refund.studentData = []
        refund.guardianData = []
      }
    }
    tableData.value = refunds
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function handleReset() {
  filters.name = ''
  filters.date = ''
  filters.rejectTime = ''
  filters.status = ''
  fetchData()
}

function handleAgree(row) {
  currentRow.value = row
  refundForm.amount = row.discountPrice || 0
  agreeDialogVisible.value = true
}

function handleReject(row) {
  currentRow.value = row
  refundForm.reason = ''
  rejectDialogVisible.value = true
}

async function handleAgreeSubmit() {
  submitLoading.value = true
  try {
    await refundAction({
      code: currentRow.value.code,
      action: 'y',
      amount: Math.round(refundForm.amount * 100),
      reason: '',
    })
    ElMessage.success('已同意退款')
    agreeDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '操作失败')
  } finally {
    submitLoading.value = false
  }
}

async function handleRejectSubmit() {
  submitLoading.value = true
  try {
    await refundAction({
      code: currentRow.value.code,
      action: 'n',
      amount: 0,
      reason: refundForm.reason || '商家拒绝',
    })
    ElMessage.success('已拒绝')
    rejectDialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '操作失败')
  } finally {
    submitLoading.value = false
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

.expand-detail {
  font-size: 14px;
  color: #606266;
  padding: 4px 0;
}

.no-action-text {
  color: #999;
  font-size: 12px;
}
</style>
