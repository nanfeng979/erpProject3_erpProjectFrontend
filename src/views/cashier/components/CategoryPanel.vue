<template>
  <div class="category-panel">
    <div class="panel-header">类别筛选</div>
    <el-tree
      ref="treeRef"
      :data="data"
      :props="{ label: 'name', children: 'children' }"
      node-key="id"
      default-expand-all
      :expand-on-click-node="false"
      @node-click="handleNodeClick"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <el-icon v-if="data.children && data.children.length"><Folder /></el-icon>
          <el-icon v-else><Document /></el-icon>
          <span style="margin-left: 5px">{{ node.label }}</span>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { Folder, Document } from '@element-plus/icons-vue'

defineProps<{
  data: any[]
}>()

const emit = defineEmits(['node-click'])

function handleNodeClick(data: any) {
  emit('node-click', data)
}
</script>

<style lang="scss" scoped>
.category-panel {
  width: 200px;
  background: #fff;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  
  .el-tree {
    flex: 1;
    overflow-y: auto;
    padding: 5px;
  }
}

.panel-header {
  padding: 10px 15px;
  border-bottom: 1px solid #ebeef5;
  font-weight: bold;
  color: #606266;
  background-color: #fafafa;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
}
</style>
