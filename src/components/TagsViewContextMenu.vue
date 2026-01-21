<template>
  <div v-if="visible" class="context-menu" :style="menuStyle" tabindex="-1" @blur="onBlur" ref="menuRef">
    <ul>
      <li @click="closeOthers">关闭其它标签</li>
      <li @click="closeRight">关闭右侧标签</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, computed } from 'vue'
import type { TagView } from '@/store/tagsView'

const props = defineProps<{
  visible: boolean
  x: number
  y: number
  tag: TagView | null
}>()
const emit = defineEmits(['close-others', 'close-right', 'close'])

const menuRef = ref<HTMLElement | null>(null)

const menuStyle = computed(() => ({
  left: props.x + 'px',
  top: props.y + 'px',
  position: 'fixed' as const,
  zIndex: '9999'
}))

function closeOthers() {
  emit('close-others', props.tag)
  emit('close')
}
function closeRight() {
  emit('close-right', props.tag)
  emit('close')
}
function onBlur() {
  emit('close')
}

watch(() => props.visible, (val) => {
  if (val) {
    nextTick(() => {
      menuRef.value?.focus()
    })
  }
})
</script>

<style scoped>
.context-menu {
  min-width: 120px;
  background: #fff;
  border: 1px solid #d8dce5;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  border-radius: 4px;
  padding: 4px 0;
  outline: none;
}
.context-menu ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.context-menu li {
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}
.context-menu li:hover {
  background: #f5f5f5;
  color: #42b983;
}
</style>
