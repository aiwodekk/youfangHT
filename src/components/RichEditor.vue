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

const props = defineProps({
  modelValue: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const editorRef = shallowRef()

const toolbarConfig = {
  excludeKeys: ['group-image', 'insertVideo', 'insertImage', 'uploadImage', 'uploadVideo'],
}
const editorConfig = {
  placeholder: '请输入内容...',
  MENU_CONF: {},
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
