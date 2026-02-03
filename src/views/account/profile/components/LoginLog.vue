<template>
  <el-card shadow="hover" class="login-log-card">
    <template #header>
      <div class="card-header">
        <span>账户登录日志 (最近10条)</span>
        <el-button type="primary" link @click="fetchLogs">刷新</el-button>
      </div>
    </template>
    
    <div v-loading="loading">
      <el-timeline v-if="logs.length > 0">
        <el-timeline-item
          v-for="log in logs"
          :key="log.id"
          :timestamp="log.loginTime"
          placement="top"
          :type="firstLogId ? 'primary' : ''"
        >
          <div class="log-content">
            <span class="ip-info">IP: {{ log.ip }}</span>
            <el-tooltip :content="log.userAgent" placement="right">
              <span class="ua-info">设备信息</span>
            </el-tooltip>
          </div>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else description="暂无登录记录" :image-size="60" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getLoginLogs, type LoginLogVO } from '@/api/account'
import { ElMessage } from 'element-plus'

const logs = ref<LoginLogVO[]>([])
const loading = ref(false)

const firstLogId = computed(() =>
  // @ts-ignore
  logs.value.length > 0 ? logs.value[0].id : null
)

const fetchLogs = async () => {
  loading.value = true
  try {
    const res = await getLoginLogs()
    logs.value = res.data
    ElMessage.success('刷新成功')
  } catch (error: any) {
    let msg = '获取登录日志失败'
    if (error && error.message) {
      msg += `：${error.message}`
    }
    ElMessage.error(msg)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchLogs()
})
</script>

<style lang="scss" scoped>
.login-log-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .log-content {
    font-size: 13px;
    color: #606266;
    
    .ip-info {
      margin-right: 15px;
    }
    
    .ua-info {
      color: #909399;
      cursor: help;
      text-decoration: underline dotted;
    }
  }
}
</style>
