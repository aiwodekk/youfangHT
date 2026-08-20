<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <span>退款管理</span>
      </template>

      <div class="filter-container">
        <el-input v-model="searchName" placeholder="学生姓名搜索" clearable style="width: 200px" @keyup.enter="handleSearch" />
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon> 搜索
        </el-button>
        <el-button @click="handleResetSearch">
          <el-icon><Refresh /></el-icon> 重置
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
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
        <el-table-column prop="created_at" label="创建时间" min-width="160" />
        <el-table-column prop="refund_reason" label="退款原因" min-width="150" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="success" link @click="handleAgree(row)">同意</el-button>
            <el-button size="small" type="danger" link @click="handleReject(row)">拒绝</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="退款金额(元)">
          <el-input-number v-model="refundForm.amount" :min="0" :max="99999" :precision="2" style="width: 200px" />
          <span style="margin-left: 10px; color: #999; font-size: 12px">
            建议金额: {{ suggestedAmount }}元
          </span>
        </el-form-item>
        <el-form-item v-if="isReject" label="拒绝原因">
          <el-input v-model="refundForm.reason" type="textarea" :rows="3" placeholder="请输入拒绝原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getRefundList, refundAction } from '@/api/refund'
import { formatPrice } from '@/utils/format'

const loading = ref(false)
const tableData = ref([])
const allData = ref([])
const searchName = ref('')
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isReject = ref(false)
const currentRow = ref(null)

const refundForm = reactive({
  amount: 0,
  reason: '',
})

const suggestedAmount = computed(() => {
  if (!currentRow.value) return '0.00'
  const price = currentRow.value.discount_price || currentRow.value.original_price || 0
  const createdAt = new Date(currentRow.value.created_at)
  const now = new Date()
  const days = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24))
  let ratio = 1
  if (days < 7) ratio = 0.7
  else if (days < 14) ratio = 0.4
  else if (days < 21) ratio = 0.1
  else ratio = 0
  return formatPrice(Math.round(price * ratio))
})

async function fetchData() {
  loading.value = true
  try {
    const res = await getRefundList()
    const items = res.data?.items || res.data || []
    allData.value = Array.isArray(items) ? items : []
    filterData()
  } catch {
    allData.value = []
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function filterData() {
  if (!searchName.value) {
    tableData.value = allData.value
  } else {
    tableData.value = allData.value.filter((item) =>
      (item.student_name || '').includes(searchName.value)
    )
  }
}

function handleSearch() {
  filterData()
}

function handleResetSearch() {
  searchName.value = ''
  filterData()
}

function handleAgree(row) {
  currentRow.value = row
  isReject.value = false
  dialogTitle.value = '同意退款'
  const price = row.discount_price || row.original_price || 0
  refundForm.amount = formatPrice(price)
  refundForm.reason = ''
  dialogVisible.value = true
}

function handleReject(row) {
  currentRow.value = row
  isReject.value = true
  dialogTitle.value = '拒绝退款'
  refundForm.amount = 0
  refundForm.reason = ''
  dialogVisible.value = true
}

async function handleSubmit() {
  submitLoading.value = true
  try {
    const data = {
      code: currentRow.value.code,
      action: isReject.value ? 'n' : 'y',
      amount: isReject.value ? 0 : Math.round(refundForm.amount * 100),
      reason: refundForm.reason || '',
    }
    await refundAction(data)
    ElMessage.success(isReject.value ? '已拒绝' : '已同意')
    dialogVisible.value = false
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
