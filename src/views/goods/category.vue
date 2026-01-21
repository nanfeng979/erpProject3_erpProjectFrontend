<template>
  <div class="category-container">
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <div class="left">
            <el-input
              v-model="filterText"
              placeholder="搜索类别名称"
              prefix-icon="Search"
              clearable
              class="filter-input"
            />
          </div>
          <div class="right">
            <el-button type="primary" icon="Plus" @click="openAddDialog()">新增顶级类别</el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="filteredTree"
        row-key="id"
        border
        default-expand-all
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        v-loading="loading"
      >
        <el-table-column prop="name" label="类别名称" min-width="250">
          <template #default="{ row }">
            <el-icon class="folder-icon" v-if="row.children && row.children.length"><FolderOpened /></el-icon>
            <el-icon class="folder-icon" v-else><Document /></el-icon>
            <span class="category-name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <!-- <el-table-column prop="id" label="ID" width="100" align="center" /> -->
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" icon="Plus" @click="openAddDialog(row)">新增子项</el-button>
            <el-button link type="primary" icon="Edit" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 专业级对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogMode === 'add' ? '新增商品类别' : '编辑类别信息'"
      width="480px"
      append-to-body
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="professional-form"
      >
        <el-form-item label="所属上级" v-if="form.parentName">
          <el-tag type="info" size="large" class="parent-tag">{{ form.parentName }}</el-tag>
        </el-form-item>
        
        <el-form-item label="类别名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="例如：西湖龙井、碳酸饮料"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>

        <div class="form-tip" v-if="dialogMode === 'add'">
          <el-icon><InfoFilled /></el-icon>
          <span>新增类别后可立即在商品编辑中使用。</span>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            确认{{ dialogMode === 'add' ? '提交' : '更新' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Search, Plus, Edit, Delete, FolderOpened, Document, InfoFilled } from '@element-plus/icons-vue'
import { getCategoryTree, addCategory, updateCategory, deleteCategory } from '@/api/goods'

// 商业化定义
defineOptions({ name: 'GoodsCategory' })

const loading = ref(false)
const submitLoading = ref(false)
const filterText = ref('')
const categoryTree = ref<any[]>([])

const filteredTree = computed(() => {
  if (!filterText.value) return categoryTree.value
  return searchTree(categoryTree.value, filterText.value)
})

function searchTree(tree: any[], query: string): any[] {
  return tree.reduce((acc, node) => {
    const matchingChildren = node.children ? searchTree(node.children, query) : []
    const nodeMatches = node.name.toLowerCase().includes(query.toLowerCase())
    if (nodeMatches || matchingChildren.length > 0) {
      acc.push({ ...node, children: matchingChildren })
    }
    return acc
  }, [] as any[])
}

const dialogVisible = ref(false)
const dialogMode = ref<'add' | 'edit'>('add')
const formRef = ref<FormInstance>()

const form = reactive({
  id: undefined as number | undefined,
  name: '',
  parentId: undefined as number | undefined,
  parentName: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '类别名称不能为空', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' }
  ]
}

function openAddDialog(parent?: any) {
  dialogMode.value = 'add'
  form.id = undefined
  form.name = ''
  form.parentId = parent?.id
  form.parentName = parent?.name || ''
  dialogVisible.value = true
}

function openEditDialog(row: any) {
  dialogMode.value = 'edit'
  form.id = row.id
  form.name = row.name
  form.parentId = row.parentId
  form.parentName = '' // 编辑时不显示上级以防混淆
  dialogVisible.value = true
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm(
      `确定要永久删除类别 "${row.name}" 及其子类别吗？此操作不可逆。`,
      '高危预警',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'error',
        draggable: true
      }
    )
    loading.value = true
    try {
      await deleteCategory(row.id)
      ElMessage.success('类别已安全移除')
      await fetchCategoryTree()
    } catch (e: any) {
      if (e.status === 403) {
        ElMessage.error('您没有权限编辑或删除此类别（仅限创建者或上级）')
      } else {
        console.error(e)
        ElMessage.error('删除失败')
      }
    }
  } catch (e) {
    // Cancelled
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (dialogMode.value === 'add') {
          await addCategory({ name: form.name, parentId: form.parentId })
          ElMessage.success('新类别创建成功')
        } else {
          try {
            await updateCategory(form.id!, { name: form.name, parentId: form.parentId })
            ElMessage.success('类别信息已更新')
          } catch (e: any) {
            if (e.status === 403) {
              ElMessage.error('您没有权限编辑或删除此类别（仅限创建者或上级）')
            } else {
              ElMessage.error('操作失败')
            }
            submitLoading.value = false
            return
          }
        }
        dialogVisible.value = false
        await fetchCategoryTree()
      } catch (e: any) {
        ElMessage.error('操作失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

async function fetchCategoryTree() {
  loading.value = true
  try {
    const res = await getCategoryTree()
    categoryTree.value = res.data
  } finally {
    loading.value = false
  }
}

onMounted(fetchCategoryTree)
</script>

<script lang="ts">
export default { name: 'GoodsCategory' }
</script>

<style lang="scss" scoped>
.category-container {
  padding: 0; // AppMain handles padding
  
  .table-card {
    border: none;
    background: transparent;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .filter-input {
        width: 240px;
      }
    }
  }

  .folder-icon {
    margin-right: 8px;
    color: #e6a23c;
    vertical-align: middle;
  }
  
  .category-name {
    font-weight: 500;
  }
}

.professional-form {
  padding: 10px 5px;
  
  .parent-tag {
    margin-bottom: 5px;
  }
}

.form-tip {
  margin-top: 20px;
  background-color: #f0f9eb;
  color: #67c23a;
  padding: 8px 16px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
