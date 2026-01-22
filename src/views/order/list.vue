<template>
  <div class="app-container">
    <!-- Search Bar -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="订单号">
          <el-input v-model="queryParams.orderId" placeholder="输入订单号" clearable @keyup.enter="handleQuery" />
        </el-form-item>
         <el-form-item label="客户">
          <el-input v-model="queryParams.customerName" placeholder="输入客户姓名" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Table -->
    <el-card shadow="never" class="table-card">
      <template #header>
         <div class="card-header">
          <span>{{ isTrash ? '废弃订单列表' : '订单列表' }}</span>
        </div>
      </template>

      <el-table v-loading="loading" :data="orderList" border stripe>
        <el-table-column label="订单号" prop="orderId" width="180" align="center" fixed />
        <el-table-column label="总金额" prop="totalAmount" width="120" align="right">
          <template #default="{ row }">
            <span class="price-text">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="支付方式" prop="payMethod" width="100" align="center">
           <template #default="{ row }">
            <el-tag :type="getPayMethodTag(row.payMethod)">{{ getPayMethodLabel(row.payMethod) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="客户" prop="customerName" width="120" align="center" />
        <el-table-column label="创建时间" prop="createTime" width="180" align="center" />
        <el-table-column label="创建人" prop="creator" width="120" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
             <el-tag :type="row.status === 'void' ? 'danger' : 'success'">
               {{ row.status === 'void' ? '已废弃' : '已完成' }}
             </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注" prop="remark" show-overflow-tooltip min-width="150" />
        
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleDetail(row)">详情</el-button>
            <el-button 
              v-if="!isTrash && row.status !== 'void'" 
              link 
              type="danger" 
              size="small" 
              @click="handleVoid(row)"
            >
              废弃
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="getList"
          @current-change="getList"
        />
      </div>
    </el-card>

    <!-- Detail Dialog -->
    <el-dialog v-model="dialogVisible" title="订单详情" width="600px" append-to-body>
      <el-descriptions :column="2" border v-if="currentOrder">
        <el-descriptions-item label="订单号">{{ currentOrder.orderId }}</el-descriptions-item>
        <el-descriptions-item label="状态">
           <el-tag :type="currentOrder.status === 'void' ? 'danger' : 'success'">
             {{ currentOrder.status === 'void' ? '已废弃' : '已完成' }}
           </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentOrder.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ getPayMethodLabel(currentOrder.payMethod) }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentOrder.customerName || '散客' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentOrder.createTime }}</el-descriptions-item>
        <el-descriptions-item label="操作员">{{ currentOrder.creator }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentOrder.remark }}</el-descriptions-item>
      </el-descriptions>

      <el-table :data="currentOrder?.items || []" border style="margin-top: 20px">
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="price" label="单价" align="right" />
        <el-table-column prop="quantity" label="数量" align="center" />
        <el-table-column label="小计" align="right">
          <template #default="{ row }">
            {{ (row.price * row.quantity).toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getOrderList, getOrderDetail, voidOrder } from '@/api/order'

defineOptions({ name: 'OrderList' })

const route = useRoute()
const loading = ref(false)
const orderList = ref<any[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const currentOrder = ref<any>(null)

const isTrash = computed(() => route.meta.isTrash === true)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 20,
  orderId: '',
  customerName: '',
  status: '' // 'completed' | 'void'
})

// Update status based on route when mounted or route changed
watch(() => route.path, () => {
   updateStatusFilter()
   handleQuery()
}, { immediate: true })

function updateStatusFilter() {
  // If viewing trash, force status='void'. Otherwise 'completed' (or empty for all valid? let's assume 'completed' for normal list)
  queryParams.status = isTrash.value ? 'void' : 'completed'
}

async function getList() {
  loading.value = true
  try {
    const res = await getOrderList(queryParams)
    orderList.value = res.data.list
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  queryParams.orderId = ''
  queryParams.customerName = ''
  handleQuery()
}

async function handleDetail(row: any) {
  loading.value = true
  try {
    const res = await getOrderDetail(row.orderId) // Assume detail needs separate call or data is enough in list
    // If list already has items, use row. But usually list is summary.
    // Let's assume we need to fetch detail or use mock
    if (res.data) {
       currentOrder.value = res.data
    } else {
       // Fallback if backend just returns list item structure
       currentOrder.value = row 
    }
    dialogVisible.value = true
  } finally {
    loading.value = false
  }
}

async function handleVoid(row: any) {
  try {
    await ElMessageBox.prompt('请输入作废原因（选填）', '确认废弃订单', {
      confirmButtonText: '确认废弃',
      cancelButtonText: '取消',
      inputType: 'textarea',
      inputPlaceholder: '备注原因...',
      type: 'warning'
    }) // Note: prompt returns { value, action }
    
    // In validOrder api we might need to pass reason. For simple version:
    await voidOrder(row.orderId || row.id)
    ElMessage.success('订单已废弃')
    getList()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

function getPayMethodLabel(method: string) {
  const map: Record<string, string> = {
    wechat: '微信',
    alipay: '支付宝',
    cash: '现金',
    other: '其它'
  }
  return map[method] || method
}

function getPayMethodTag(method: string) {
  const map: Record<string, string> = {
    wechat: 'success',
    alipay: 'primary',
    cash: 'warning',
    other: 'info'
  }
  return map[method] || ''
}
</script>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .price-text {
    font-weight: bold;
    color: #f56c6c;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
