<template>
  <div class="rich-editor" style="border: 1px solid #dcdfe6; border-radius: 4px">
    <Toolbar
      class="rich-toolbar"
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
      mode="simple"
      style="border-bottom: 1px solid #dcdfe6"
    />
    <Editor
      :modelValue="modelValue"
      :defaultConfig="editorConfig"
      mode="simple"
      style="height: 260px; overflow-y: hidden"
      @update:modelValue="onUpdate"
      @onCreated="handleCreated"
      @onDestroyed="handleDestroyed"
    />
  </div>
</template>

<script setup>
import '@wangeditor/editor/dist/css/style.css'
import { shallowRef, onBeforeUnmount } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { ElMessage } from 'element-plus'
import { uploadImage, getImageUrl } from '@/api/file'

const props = defineProps({
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const editorRef = shallowRef()

const toolbarConfig = {
  toolbarKeys: [
    'headerSelect',
    'fontFamily',
    'fontSize',
    'lineHeight',
    '|',
    'bold',
    'italic',
    'underline',
    'through',
    'color',
    'bgColor',
    '|',
    'bulletedList',
    'numberedList',
    'justifyLeft',
    'justifyCenter',
    'justifyRight',
    '|',
    'insertLink',
    'insertImage',
    'uploadImage',
    'insertVideo',
    'insertTable',
    '|',
    'undo',
    'redo',
    '|',
    'fullScreen',
  ],
}

const editorConfig = {
  placeholder: '请输入内容...',
  MENU_CONF: {
    uploadImage: {
      customUpload: handleUploadImage,
    },
  },
}

function toAbsoluteUrl(url) {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url)) return url
  return `${window.location.origin}${getImageUrl(url)}`
}

async function handleUploadImage(file, insertFn) {
  if (!file.type.startsWith('image/')) {
    ElMessage.error('只能上传图片文件')
    return
  }
  if (file.size / 1024 / 1024 > 10) {
    ElMessage.error('图片大小不能超过 10MB')
    return
  }
  try {
    const res = await uploadImage(file)
    if (res.code === 200 && res.data) {
      insertFn(toAbsoluteUrl(res.data), file.name || '图片', '')
      ElMessage.success('图片上传成功')
    }
  } catch (error) {
    console.error('图片上传失败', error)
  }
}

function handleCreated(editor) {
  editorRef.value = editor
}

function handleDestroyed() {
  editorRef.value = null
}

function onUpdate(value) {
  emit('update:modelValue', value)
}

onBeforeUnmount(() => {
  editorRef.value = null
})
</script>

<style>
.w-e-full-screen-container {
  z-index: 10000 !important;
}

.rich-editor .w-e-text-container [data-slate-editor] {
  cursor: text;
  caret-color: #ff4d4f;
}

.rich-editor .w-e-text-container [data-slate-editor] img,
.rich-editor .w-e-text-container [data-slate-editor] .w-e-selected-image-container {
  cursor: move;
}

.rich-editor .w-e-text-container [data-slate-editor] img {
  max-width: 320px;
  height: auto;
}

.rich-editor .w-e-toolbar button:not(.disabled),
.rich-editor .w-e-bar-item button:not(.disabled),
.rich-editor .w-e-select-list ul li,
.rich-editor .w-e-panel-content-color li,
.rich-editor .w-e-panel-content-emotion li,
.rich-editor .w-e-panel-content-table td,
.rich-editor .w-e-modal button,
.rich-editor .w-e-modal .btn-close {
  cursor: pointer;
}

.rich-editor .w-e-bar-item .disabled,
.rich-editor .w-e-bar-item button.disabled {
  cursor: not-allowed;
}
</style>
