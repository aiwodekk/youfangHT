<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>学校管理</span>
          <el-button type="success" @click="handleAdd">添加学校</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column prop="id" label="学校Id" width="100" sortable />
        <el-table-column prop="name" label="学校名称" sortable />
        <el-table-column prop="weight" label="权重" width="120" sortable />
        <el-table-column label="操作" width="170">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-popconfirm title="确定删除该学校吗？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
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

    <el-dialog v-model="dialogVisible" :title="isAdd ? '添加学校' : '修改学校信息'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="formData" label-width="120px">
        <el-form-item label="学校名称" prop="name">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="权重" prop="weight">
          <el-input-number v-model="formData.weight" :min="0" :max="999999" :controls="true" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getSchools, addSchool, updateSchool, deleteSchool } from '@/api/school'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

const dialogVisible = ref(false)
const isAdd = ref(true)

const formRef = ref(null)
const formData = reactive({
  id: null,
  name: '',
  weight: 0,
})

async function fetchData() {
  loading.value = true
  try {
    const res = await getSchools({ page: page.value, size: size.value })
    const items = res.data?.items || res.data || []
    total.value = res.data?.total ?? items.length
    tableData.value = Array.isArray(items) ? items : []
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

function handleAdd() {
  isAdd.value = true
  Object.assign(formData, { id: null, name: '', weight: 0 })
  dialogVisible.value = true
}

function handleEdit(row) {
  isAdd.value = false
  Object.assign(formData, { id: row.id, name: row.name || '', weight: row.weight ?? 0 })
  dialogVisible.value = true
}

async function handleSubmit() {
  submitLoading.value = true
  try {
    const payload = { name: formData.name, weight: formData.weight }
    if (isAdd.value) {
      await addSchool(payload)
      ElMessage.success('添加成功')
      page.value = 1
    } else {
      await updateSchool(formData.id, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '操作失败')
  } finally {
    submitLoading.value = false
  }
}

async function handleDelete(row) {
  try {
    await deleteSchool(row.id)
    ElMessage.success('删除成功')
    if (tableData.value.length === 1 && page.value > 1) page.value -= 1
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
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

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
}
</style>
