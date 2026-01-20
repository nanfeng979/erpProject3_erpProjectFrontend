<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>个人中心</span>
        </div>
      </template>
      <el-descriptions title="账户信息" border>
        <el-descriptions-item label="用户名">{{ userStore.userInfo.username }}</el-descriptions-item>
        <el-descriptions-item label="角色">
                <el-tag>{{ roleLabel }}</el-tag>
              </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

defineOptions({ name: 'AccountProfile' })

const userStore = useUserStore()

const roleLabel = computed(() => {
  const roleMap = {
    admin: '管理员',
    manager: '店长',
    employee: '普通员工'
  } as const
  return roleMap[userStore.userInfo.role] || userStore.userInfo.role
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}
</style>
