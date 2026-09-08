<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>行前告知书管理</span>
          <el-button type="success" :loading="saveLoading" @click="handleSave">保存</el-button>
        </div>
      </template>

      <div v-loading="loading" class="notice-wrap">
        <el-alert
          title="该内容为学员报名前需阅读并电子签名的行前告知书。修改保存后，小程序端将实时获取最新内容。"
          type="info"
          :closable="false"
          show-icon
          class="notice-alert"
        />
        <el-input
          v-model="content"
          type="textarea"
          :rows="18"
          placeholder="请输入行前告知书内容..."
          resize="vertical"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getPreTripNotice, updatePreTripNotice } from '@/api/preTripNotice'

const loading = ref(false)
const saveLoading = ref(false)
const content = ref('')

async function fetchData() {
  loading.value = true
  try {
    const res = await getPreTripNotice()
    content.value = res.data?.content || ''
  } catch {
    content.value = ''
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  saveLoading.value = true
  try {
    await updatePreTripNotice(content.value)
    ElMessage.success('保存成功')
  } catch (err) {
    ElMessage.error(err.message || '保存失败')
  } finally {
    saveLoading.value = false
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

.notice-wrap {
  .notice-alert {
    margin-bottom: 16px;
  }
}
</style>