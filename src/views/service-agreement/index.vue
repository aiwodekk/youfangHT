<template>
  <div class="page-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>服务协议管理</span>
          <el-button type="success" :loading="saveLoading" @click="handleSave">保存</el-button>
        </div>
      </template>

      <div v-loading="loading" class="notice-wrap">
        <el-alert
          title="该内容为学员报名前需阅读并同意的服务协议。修改保存后，小程序端报名时实时获取最新内容。"
          type="info"
          :closable="false"
          show-icon
          class="notice-alert"
        />
        <el-input
          v-model="content"
          type="textarea"
          :rows="18"
          placeholder="请输入服务协议内容..."
          resize="vertical"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getServiceAgreement, updateServiceAgreement } from '@/api/serviceAgreement'

const loading = ref(false)
const saveLoading = ref(false)
const content = ref('')

async function fetchData() {
  loading.value = true
  try {
    const res = await getServiceAgreement()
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
    await updateServiceAgreement(content.value)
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