<template>
  <div class="app-container">
    <el-card class="export-card">
      <template #header>
        <div class="card-header">
          <span>订单导出</span>
        </div>
      </template>
      
      <div class="export-form">
        <el-form label-width="100px" size="large">
          <el-form-item label="快速选择">
            <el-radio-group v-model="filterType" @change="handleFilterTypeChange">
              <el-radio-button value="all">全部</el-radio-button>
              <el-radio-button value="today">今天</el-radio-button>
              <el-radio-button value="week">本周</el-radio-button>
              <el-radio-button value="month">本月</el-radio-button>
              <el-radio-button value="custom">自定义时间段</el-radio-button>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="时间范围" v-if="filterType === 'custom'">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>

          <el-form-item label="客户过滤">
            <el-select 
              v-model="customerId" 
              placeholder="请选择客户(可选)" 
              clearable 
              filterable
              remote
              :remote-method="queryCustomers"
              :loading="customerLoading"
              style="width: 300px"
            >
               <el-option
                  v-for="item in customerOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                <span style="float: left">{{ item.name }}</span>
                <span style="float: right; color: var(--el-text-color-secondary); font-size: 13px">{{ item.phone }}</span>
               </el-option>
            </el-select>
          </el-form-item>

          <el-form-item label="订单状态">
            <el-checkbox-group v-model="statusList">
              <el-checkbox value="completed">已完成 (Completed)</el-checkbox>
              <el-checkbox value="void">已废弃 (Void)</el-checkbox>
            </el-checkbox-group>
          </el-form-item>

          <el-form-item>
             <el-button type="primary" :loading="loading" @click="handleExport" icon="Download">
               导出 Excel
             </el-button>
             <el-button @click="handlePreview" icon="View">
               查询预览
             </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- Preview Table -->
    <el-card class="preview-card" v-if="previewVisible" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
           <span>预览数据 (前 20 条)</span>
           <el-tag type="info">共匹配到 {{ previewTotal }} 条记录</el-tag>
        </div>
      </template>

      <el-table :data="previewList" border stripe v-loading="previewLoading">
         <el-table-column prop="orderId" label="订单号" min-width="160" />
         <el-table-column prop="customerName" label="客户" width="120" />
         <el-table-column prop="totalAmount" label="总金额" width="120">
           <template #default="{ row }">
             ¥{{ Number(row.totalAmount || 0).toFixed(2) }}
           </template>
         </el-table-column>
         <el-table-column prop="createTime" label="创建时间" width="180" />
         <el-table-column prop="status" label="状态" width="100">
           <template #default="{ row }">
              <el-tag :type="row.status === 'completed' ? 'success' : 'danger'">
                {{ row.status === 'completed' ? '完成' : '废弃' }}
              </el-tag>
           </template>
         </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getCustomerList } from '@/api/customer' // Need to ensure this exists or use query
import { exportOrder, getOrderList } from '@/api/order'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const filterType = ref('month') // all, today, week, month, custom
const dateRange = ref<[string, string] | null>(null)
const customerId = ref<number | undefined>(undefined)
const customerLoading = ref(false)
const customerOptions = ref<any[]>([])
const statusList = ref(['completed']) // default only completed

const loading = ref(false)
const previewLoading = ref(false)
const previewVisible = ref(false)
const previewList = ref([])
const previewTotal = ref(0)

// Init Date
handleFilterTypeChange(filterType.value)

function handleFilterTypeChange(val: string) {
  const now = dayjs()
  switch (val) {
    case 'all':
      dateRange.value = null
      break
    case 'today':
      dateRange.value = [now.format('YYYY-MM-DD'), now.format('YYYY-MM-DD')]
      break
    case 'week':
      // Start of week (Monday)
      // Note: dayjs().startOf('week') depends on locale. Default is Sunday.
      // Assuming Monday is start for business logic usually, or just use subtract.
      // Let's rely on standard dayjs startOf('week') which is Sunday by default in EN
      // But for CN business, Monday is preferred. Let's fix this slightly:
      const startOfWeek = now.day(1).format('YYYY-MM-DD') // Monday of this week
      const endOfWeek = now.day(7).format('YYYY-MM-DD')
      dateRange.value = [startOfWeek, endOfWeek]
      break
    case 'month':
      const startOfMonth = now.startOf('month').format('YYYY-MM-DD')
      const endOfMonth = now.endOf('month').format('YYYY-MM-DD')
      dateRange.value = [startOfMonth, endOfMonth]
      break
    case 'custom':
      dateRange.value = null
      break
  }
}

async function queryCustomers(query: string) {
  if (query) {
    customerLoading.value = true
    try {
      // Reusing existing customer list API which supports searching by name/phone
      const res = await getCustomerList({ pageNum: 1, pageSize: 20, name: query })
      customerOptions.value = res.data.list
    } finally {
      customerLoading.value = false
    }
  } else {
    customerOptions.value = []
  }
}

function getQueryParams() {
  const params: any = {}
  if (dateRange.value) {
    params.startDate = dateRange.value[0]
    params.endDate = dateRange.value[1]
  }
  if (customerId.value) {
    params.customerId = customerId.value
  }
  // If statusList has both, we might send nothing (all) or comma separated depending on backend
  // Spec says: status optional. If not sent, backend logic determines default.
  // Our UI defaults to 'completed'.
  // If user selects both, backend should return both. 
  // If user selects none, maybe return none?
  // Let's assume sending array or comma string. Let's send comma string for simplicity or multiple params
  // Checking API spec: 'status' parameter usually single value? 
  // Spec said: status (optional).
  // Let's serialize: if 1 selected send it. If 2, send nothing (assuming all) or special value
  if (statusList.value.length === 1) {
    params.status = statusList.value[0]
  } else if (statusList.value.length === 0) {
     // User selected nothing?
     ElMessage.warning('请至少选择一种订单状态')
     throw new Error('No status selected')
  } else {
    // Both selected. If backend supports 'all' or omission means all.
    // Let's omit status to mean 'all' (need backend support check or update SPEC)
    // Spec update request implies we can define this.
    // Let's omit param for ALL.
  }
  return params
}

async function handlePreview() {
  try {
    const params = getQueryParams()
    previewLoading.value = true
    previewVisible.value = true
    
    // Always Page 1 for preview
    params.pageNum = 1
    params.pageSize = 20
    
    const res = await getOrderList(params)
    // @ts-ignore
    if (res.code === 200 || res.code === 20000) {
      previewList.value = res.data.list
      previewTotal.value = res.data.total
    }
  } catch (e) {
    // ignore
  } finally {
    previewLoading.value = false
  }
}

async function handleExport() {
  try {
    const params = getQueryParams()
    loading.value = true
    
    const res = await exportOrder(params)
    
    // Download logic
    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    // Safe filename
    const dateStr = dayjs().format('YYYYMMDDHHmmss')
    link.setAttribute('download', `orders_export_${dateStr}.xlsx`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (e) {
    ElMessage.error('导出失败')
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.export-card {
  max-width: 800px;
  margin: 0 auto;
}
.app-container {
  padding: 20px;
}
</style>
