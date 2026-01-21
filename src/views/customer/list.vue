<template>
  <div class="customer-container">
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="客户姓名">
          <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="queryParams.phone" placeholder="请输入手机号" clearable @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <el-button type="primary" icon="Plus" @click="$router.push('/customer/create')">新增客户</el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="customerList" border stripe>
        <el-table-column label="ID" align="center" prop="id" width="80" />
        <el-table-column label="姓名" align="center" prop="name" min-width="40" />
        <el-table-column label="手机号" align="center" prop="phone" width="150" />
        <el-table-column label="地址" align="center" prop="address" show-overflow-tooltip />
        <!-- <el-table-column label="创建人" align="center" prop="creator" width="120" /> -->
        <!-- <el-table-column label="创建时间" align="center" prop="createTime" width="180" /> -->
        <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip />
        <el-table-column label="操作" align="center" width="200" fixed="right">
          <template #default="scope">
            <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)">修改</el-button>
            <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="getList"
          @current-change="getList"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { getCustomerList, deleteCustomer } from '@/api/customer'

defineOptions({ name: 'CustomerList' })

const router = useRouter()
const loading = ref(false)
const customerList = ref([])
const total = ref(0)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 20,
  name: '',
  phone: ''
})

async function getList() {
  loading.value = true
  try {
    const res = await getCustomerList(queryParams)
    customerList.value = res.data.list || []
    total.value = res.data.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  queryParams.name = ''
  queryParams.phone = ''
  handleQuery()
}

function handleUpdate(row: any) {
  router.push(`/customer/edit/${row.id}`)
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm(`是否确认删除客户 "${row.name}"？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteCustomer(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') {
      if (error.code === 403) {
        ElMessage.error(error.message || '您没有权限删除此客户')
      } else {
        ElMessage.error(error.message || '删除失败')
      }
    }
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.customer-container {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
