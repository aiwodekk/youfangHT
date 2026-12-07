<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>资讯管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 添加资讯
          </el-button>
        </div>
      </template>

      <div class="filter-container">
        <el-input v-model="searchName" placeholder="资讯名称" clearable style="width: 200px" @keyup.enter="handleSearch" />
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon> 搜索
        </el-button>
        <el-button @click="handleReset">
          <el-icon><Refresh /></el-icon> 重置
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="资讯标题" min-width="200" />
        <el-table-column prop="content" label="资讯链接" min-width="250" show-overflow-tooltip />
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.cover_url"
              :src="getImageUrl(row.cover_url)"
              :preview-src-list="[getImageUrl(row.cover_url)]"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px"
            />
            <span v-else style="color: #ccc">无图片</span>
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
          v-model:current-page="page"
          v-model:page-size="size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="资讯标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入资讯标题" />
        </el-form-item>
        <el-form-item label="资讯链接" prop="content">
          <el-input v-model="formData.content" type="textarea" :rows="4" placeholder="请输入资讯链接" />
        </el-form-item>
        <el-form-item label="封面图片">
          <el-upload
            :action="uploadAction"
            :headers="uploadHeaders"
            :show-file-list="false"
            :on-success="handleUploadSuccess"
            :before-upload="beforeUpload"
            accept="image/*"
          >
            <el-image
              v-if="formData.cover_url"
              :src="getImageUrl(formData.cover_url)"
              fit="cover"
              style="width: 120px; height: 120px; border-radius: 4px"
            />
            <div v-else class="upload-placeholder">
              <el-icon><Plus /></el-icon>
              <span>上传图片</span>
            </div>
          </el-upload>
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
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getInformationList, addInformation, updateInformation, deleteInformation } from '@/api/information'
import { getImageUrl } from '@/api/file'
import { getToken } from '@/utils/auth'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const searchName = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('添加资讯')
const isEdit = ref(false)

const formRef = ref(null)
const formData = reactive({
  id: null,
  title: '',
  content: '',
  cover_url: '',
})

const formRules = {
  title: [{ required: true, message: '请输入资讯标题', trigger: 'blur' }],
}

const uploadAction = '/api/stream/uploadImage'
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${getToken()}`,
}))

async function fetchData() {
  loading.value = true
  try {
    const params = { page: page.value, size: size.value }
    if (searchName.value) params.title = searchName.value
    const res = await getInformationList(params)
    const items = res.data?.items || res.data || []
    total.value = res.data?.total || items.length
    tableData.value = Array.isArray(items) ? items : []
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  fetchData()
}

function handleReset() {
  searchName.value = ''
  page.value = 1
  fetchData()
}

function handleAdd() {
  isEdit.value = false
  dialogTitle.value = '添加资讯'
  Object.assign(formData, { id: null, title: '', content: '', cover_url: '' })
  dialogVisible.value = true
}

function handleEdit(row) {
  isEdit.value = true
  dialogTitle.value = '编辑资讯'
  Object.assign(formData, {
    id: row.id,
    title: row.title || '',
    content: row.content || '',
    cover_url: row.cover_url || '',
  })
  dialogVisible.value = true
}

function beforeUpload(file) {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isImage) { ElMessage.error('只能上传图片文件'); return false }
  if (!isLt10M) { ElMessage.error('图片大小不能超过 10MB'); return false }
  return true
}

function handleUploadSuccess(response) {
  if (response.code === 200 && response.data) {
    formData.cover_url = response.data
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

async function handleSubmit() {
  const formEl = formRef.value
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      const data = { title: formData.title, content: formData.content, cover_url: formData.cover_url }
      if (isEdit.value) {
        await updateInformation(formData.id, data)
        ElMessage.success('更新成功')
      } else {
        await addInformation(data)
        ElMessage.success('添加成功')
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
    await deleteInformation(row.id)
    ElMessage.success('删除成功')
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

.upload-placeholder {
  width: 120px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  color: #999;

  &:hover {
    border-color: #409eff;
    color: #409eff;
  }

  .el-icon {
    font-size: 28px;
    margin-bottom: 8px;
  }
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
}
</style>
