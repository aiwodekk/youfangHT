<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>衣服尺码管理</span>
          <el-button type="success" @click="handleAdd">新增尺码</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" sortable />
        <el-table-column prop="name" label="尺码名称" width="140" sortable />
        <el-table-column prop="sort_order" label="排序" width="100" sortable />
        <el-table-column label="图片">
          <template #default="{ row }">
            <div class="pic-row">
              <el-image
                v-for="(pic, i) in (row.pictures || [])"
                :key="i"
                :src="getImageUrl(pic.url)"
                :preview-src-list="(row.pictures || []).map((p) => getImageUrl(p.url))"
                fit="cover"
                class="pic-thumb"
              />
              <el-tag v-if="!(row.pictures || []).length" size="small" type="info">暂无图片</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="warning" link @click="handleManagePictures(row)">管理图片</el-button>
            <el-popconfirm title="确定删除该尺码吗？关联图片也会一并删除" @confirm="handleDelete(row)">
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isAdd ? '新增尺码' : '编辑尺码'" width="480px" destroy-on-close>
      <el-form ref="formRef" :model="formData" label-width="100px">
        <el-form-item label="尺码名称" prop="name">
          <el-input v-model="formData.name" placeholder="如: S / M / L / XL" maxlength="10" />
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number v-model="formData.sort_order" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="picDialogVisible" :title="`管理图片 - ${currentSize?.name || ''}`" width="640px" destroy-on-close @close="onPicDialogClose">
      <div class="pic-upload-area">
        <input ref="fileInputRef" type="file" accept=".jpg,.png,.jpeg" multiple class="file-input" @change="handleFileChange" />
        <div v-if="pendingFiles.length || uploading" class="pending-list">
          <div class="pending-count">已选 {{ pendingFiles.length }} 张待上传</div>
          <el-button type="primary" :loading="uploading" @click="uploadPictures">上传图片</el-button>
        </div>
      </div>

      <el-divider />

      <div v-loading="picLoading" class="pic-grid">
        <div v-for="(pic, i) in currentPictures" :key="i" class="pic-item">
          <el-image :src="getImageUrl(pic.url)" :preview-src-list="currentPictures.map((p) => getImageUrl(p.url))" fit="cover" class="pic-item-img" />
          <el-button type="danger" size="small" circle class="pic-del" @click="handleDeletePicture(pic)">X</el-button>
        </div>
        <div v-if="!currentPictures.length && !picLoading" class="pic-empty">暂无图片，请上传</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getClothSizes, addClothSize, updateClothSize, deleteClothSize,
  addClothSizePictures, deleteClothSizePicture,
} from '@/api/clothSize'
import { uploadImage, getImageUrl } from '@/api/file'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])

const dialogVisible = ref(false)
const isAdd = ref(true)
const formRef = ref(null)
const formData = reactive({
  id: null,
  name: '',
  sort_order: 0,
})

const picDialogVisible = ref(false)
const picLoading = ref(false)
const currentSize = ref(null)
const currentPictures = ref([])
const pendingFiles = ref([])
const uploading = ref(false)
const fileInputRef = ref(null)

async function fetchData() {
  loading.value = true
  try {
    const res = await getClothSizes()
    const items = res.data || res || []
    tableData.value = Array.isArray(items) ? items : []
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  isAdd.value = true
  Object.assign(formData, { id: null, name: '', sort_order: tableData.value.length })
  dialogVisible.value = true
}

function handleEdit(row) {
  isAdd.value = false
  Object.assign(formData, { id: row.id, name: row.name || '', sort_order: row.sort_order || 0 })
  dialogVisible.value = true
}

async function handleSubmit() {
  const name = formData.name.trim()
  if (!name) {
    ElMessage.warning('请输入尺码名称')
    return
  }
  submitLoading.value = true
  try {
    if (isAdd.value) {
      await addClothSize({ name, sort_order: formData.sort_order })
      ElMessage.success('新增成功')
    } else {
      await updateClothSize(formData.id, { name, sort_order: formData.sort_order })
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
    await deleteClothSize(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (err) {
    ElMessage.error(err.message || '删除失败')
  }
}

function handleManagePictures(row) {
  currentSize.value = row
  currentPictures.value = [...(row.pictures || [])]
  pendingFiles.value = []
  picDialogVisible.value = true
}

function onPicDialogClose() {
  fetchData()
}

function handleFileChange(e) {
  pendingFiles.value = []
  const files = e.target.files || []
  for (let i = 0; i < files.length; i++) {
    pendingFiles.value.push(files[i])
  }
  e.target.value = ''
}

async function uploadPictures() {
  if (!pendingFiles.value.length) return
  uploading.value = true
  try {
    const rawUrls = []
    for (const file of pendingFiles.value) {
      const res = await uploadImage(file)
      if (res.code === 200 && res.data) {
        rawUrls.push(res.data)
      }
    }
    if (rawUrls.length) {
      const res = await addClothSizePictures(currentSize.value.id, rawUrls)
      if (res.data?.pictures) {
        currentPictures.value = res.data.pictures
      } else {
        currentPictures.value.push(...rawUrls.map((url, i) => ({ id: -1 - i, url, sort_order: 0 })))
      }
      ElMessage.success('图片上传成功')
    }
    pendingFiles.value = []
  } catch (err) {
    ElMessage.error(err.message || '图片上传失败')
  } finally {
    uploading.value = false
  }
}

async function handleDeletePicture(pic) {
  try {
    await deleteClothSizePicture(pic.id)
    currentPictures.value = currentPictures.value.filter((p) => p.id !== pic.id)
    ElMessage.success('删除成功')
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

.pic-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.pic-thumb {
  width: 48px;
  height: 48px;
  border-radius: 4px;
}

.pic-upload-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pic-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 80px;
}

.pic-item {
  position: relative;
  width: 96px;
  height: 96px;
}

.pic-item-img {
  width: 96px;
  height: 96px;
  border-radius: 6px;
}

.pic-del {
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 2;
}

.pic-empty {
  width: 100%;
  text-align: center;
  color: #999;
  line-height: 80px;
  font-size: 13px;
}

.pending-list {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pending-count {
  color: #666;
  font-size: 13px;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .pic-upload-area {
    flex-wrap: wrap;
  }

  .pending-list {
    flex-wrap: wrap;
  }
}
</style>