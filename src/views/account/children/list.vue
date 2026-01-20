<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>子账户列表</span>
          <el-button type="primary" link @click="handleRefresh">刷新</el-button>
        </div>
      </template>

      <el-table
        :data="tableData"
        border
        v-loading="loading"
        element-loading-text="正在同步子账户数据..."
        element-loading-background="rgba(255,255,255,0.7)"
      >
        <el-table-column prop="username" label="账户名" width="180" />
        <el-table-column prop="roleLabel" label="角色" width="120" />
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleReset(row)">重置密码</el-button>
            <el-button type="danger" link @click="handleDisable(row)">禁用</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && tableData.length === 0" description="暂无子账户" class="empty-state" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getChildAccounts, type AccountVO } from '@/api/account'

defineOptions({ name: 'AccountList' })

const loading = ref(false)
const tableData = ref<Array<AccountVO & { roleLabel: string }>>([])

const roleMap: Record<AccountVO['role'], string> = {
  admin: '管理员',
  manager: '店长',
  employee: '普通员工'
}

function mapAccounts(list: AccountVO[]) {
  return list.map(item => ({
    ...item,
    roleLabel: roleMap[item.role] || item.role
  }))
}

async function fetchAccounts() {
  loading.value = true
  try {
    const res = await getChildAccounts()
    tableData.value = mapAccounts(res.data || [])
    // 若后端暂未实现，走到 catch
  } catch (error: any) {
    if (import.meta.env.DEV) {
      const mock: AccountVO[] = [
        { id: 1, username: 'account001', role: 'manager', createTime: '2026-01-10 10:12:00' },
        { id: 2, username: 'frontdesk01', role: 'employee', createTime: '2026-01-11 09:02:25' }
      ]
      tableData.value = mapAccounts(mock)
      ElMessage.info('已加载演示数据，待后端接口联调后即可切换为真实数据。')
    } else {
      tableData.value = []
      ElMessage.error(error?.message || '子账户列表加载失败')
    }
  } finally {
    loading.value = false
  }
}

function handleRefresh() {
  fetchAccounts()
}

function handleReset(row: AccountVO) {
  ElMessage.info(`已向后端发送重置【${row.username}】密码的指令（待实现）`)
}

function handleDisable(row: AccountVO) {
  ElMessage.warning(`已触发禁用【${row.username}】流程（待实现）`)
}

onMounted(() => {
  fetchAccounts()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.empty-state {
  margin-top: 20px;
}
</style>
