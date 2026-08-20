<template>
  <div class="image-upload">
    <el-upload
      :action="uploadAction"
      :headers="uploadHeaders"
      :file-list="fileList"
      :on-success="handleSuccess"
      :on-remove="handleRemove"
      :before-upload="beforeUpload"
      :limit="limit"
      :on-exceed="handleExceed"
      list-type="picture-card"
      accept="image/*"
    >
      <el-icon><Plus /></el-icon>
    </el-upload>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'
import { getImageUrl } from '@/api/file'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  limit: { type: Number, default: 10 },
})

const emit = defineEmits(['update:modelValue'])

const uploadAction = '/api/stream/uploadImage'
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${getToken()}`,
}))

const fileList = computed(() => {
  return props.modelValue.map((url, index) => ({
    name: `image-${index}`,
    url: getImageUrl(url),
    raw: { url },
  }))
})

function beforeUpload(file) {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB')
    return false
  }
  return true
}

function handleSuccess(response, file, files) {
  if (response.code === 200 && response.data) {
    const newList = [...props.modelValue, response.data]
    emit('update:modelValue', newList)
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

function handleRemove(file) {
  const url = file.url || file.raw?.url
  if (url) {
    const newList = props.modelValue.filter((u) => u !== url)
    emit('update:modelValue', newList)
  }
}

function handleExceed() {
  ElMessage.warning(`最多只能上传 ${props.limit} 张图片`)
}
</script>
