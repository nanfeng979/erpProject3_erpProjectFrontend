<template>
  <div class="app-container">
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="queryParams" class="demo-form-inline">
        <el-form-item label="商品名称">
          <el-input v-model="queryParams.name" placeholder="搜索商品名称" clearable />
        </el-form-item>
        <el-form-item label="商品类别">
          <el-tree-select
            v-model="queryParams.categoryId"
            :data="categoryOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="选择类别"
            clearable
            check-strictly
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="条形码">
          <el-input v-model="queryParams.barcode" placeholder="条形码" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>商品列表</span>
          </div>
          <div class="header-right">
            <el-button type="primary" icon="Plus" @click="$router.push('/goods/create')">新增商品</el-button>
          </div>
        </div>
      </template>

      <el-table v-loading="loading" :data="goodsList" border stripe>
        <el-table-column type="index" width="55" label="序号" align="center" />
        <el-table-column prop="name" label="商品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="类别" width="120" align="center" />
        <el-table-column prop="price" label="销售价格" width="100" align="center">
          <template #default="{ row }">
            {{ formatValue(row.price) }}
          </template>
        </el-table-column>
        <el-table-column prop="purchasePrice" label="进货价格" width="100" align="center">
          <template #default="{ row }">
            {{ formatValue(row.purchasePrice) }}
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStockType(row.stock)">{{ formatValue(row.stock) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="barcode" label="条形码" width="140" align="center">
          <template #default="{ row }">
            {{ row.barcode || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建者" width="100" align="center" />
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="scope">
            <el-button
              type="primary"
              link
              icon="Edit"
              :disabled="!hasPermission(scope.row)"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              icon="Delete"
              :disabled="!hasPermission(scope.row)"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="getList"
          @current-change="getList"
        />
      </div>
    </el-card>

    <!-- 编辑弹窗后续可增加，这里先简单提示 -->
    <el-dialog v-model="editDialogVisible" title="编辑商品" width="600px">
      <p>功能完善中，当前重点展示权限控制逻辑。</p>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="editDialogVisible = false">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, warn } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getGoodsList, deleteGoods, getCategoryTree, type GoodsItem } from '@/api/goods'
import { useUserStore } from '@/store/user'

defineOptions({ name: 'GoodsList' })

const userStore = useUserStore()
const loading = ref(false)
const goodsList = ref<any[]>([])
const total = ref(0)
const categoryOptions = ref<any[]>([])
const categoryMap = ref<Record<number, string>>({})
const editDialogVisible = ref(false)

const queryParams = reactive({
  page: 1,
  pageSize: 10,
  name: '',
  categoryId: undefined,
  barcode: ''
})

const roleLevelMap: Record<string, number> = {
  admin: 3,
  manager: 2,
  employee: 1
}

onMounted(() => {
  getList()
  fetchCategoryTree()
})

const fetchCategoryTree = async () => {
  try {
    const res = await getCategoryTree()
    categoryOptions.value = res.data
    // 构建类别ID到名称的映射表
    const map: Record<number, string> = {}
    const traverse = (nodes: any[]) => {
      nodes.forEach(node => {
        map[node.id] = node.name
        if (node.children && node.children.length) traverse(node.children)
      })
    }
    traverse(res.data)
    categoryMap.value = map
  } catch (error) {
    console.error('获取类别失败', error)
  }
}

const getList = async () => {
  loading.value = true
  try {
    const res: any = await getGoodsList(queryParams)
    // 兼容后端 data 不是数组的情况
    let list = Array.isArray(res.data) ? res.data : (Array.isArray(res.data?.list) ? res.data.list : [])
    // 若后端未返回 categoryName，前端自动补充
    goodsList.value = list.map((item: any) => ({
      ...item,
      categoryName: item.categoryName || categoryMap.value[item.categoryId] || '-'
    }))
    total.value = res.total || res.data?.total || 0
  } catch (error) {
    console.error(error)
    goodsList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.page = 1
  getList()
}

const resetQuery = () => {
  queryParams.name = ''
  queryParams.categoryId = undefined
  queryParams.barcode = ''
  handleQuery()
}

const formatValue = (val: any) => {
  if (val === -1 || val === null || val === undefined) return '-'
  return val
}

const getStockType = (stock: any) => {
  if (stock === -1 || stock === null) return 'info'
  if (stock === 0) return 'danger'
  if (stock < 10) return 'warning'
  return 'success'
}

const hasPermission = (row: any) => {
  const currentUser = userStore.userInfo
  if (!currentUser) return false
  
  // 管理员拥有所有权限
  if (currentUser.role === 'admin') return true
  
  // 创建者本人有权限
  if (currentUser.username === row.creator) return true
  
  // 高级别角色有权操作低级别角色的内容
  const currentLevel = roleLevelMap[currentUser.role] || 0
  const creatorLevel = roleLevelMap[row.creatorRole] || 0
  
  return currentLevel > creatorLevel
}

const handleEdit = (row: any) => {
  editDialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除商品 "${row.name}" 吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res: any = await deleteGoods(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        getList()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      console.error(error)
    }
  })
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.search-card {
  margin-bottom: 20px;
}
.table-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
