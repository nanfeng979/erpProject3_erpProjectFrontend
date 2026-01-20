<template>
  <div class="profile-container">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="user-card" shadow="hover">
          <div class="user-profile">
            <div class="avatar-box">
              <el-avatar :size="100" icon="UserFilled" />
            </div>
            <h3 class="username">{{ userStore.userInfo?.username || '未登录' }}</h3>
            <div class="role-tag">
              <el-tag :type="roleType">{{ roleLabel }}</el-tag>
            </div>
          </div>
          <div class="user-details">
            <div class="detail-item">
              <span class="label">所属店铺:</span>
              <span class="value">总店 (演示版)</span>
            </div>
            <div class="detail-item">
              <span class="label">账户状态:</span>
              <span class="value success">正常运行</span>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>账号安全设置</span>
            </div>
          </template>
          <el-form label-position="top">
            <el-form-item label="修改登录密码">
              <el-button type="primary" plain>重置密码</el-button>
              <span class="tip">定期修改密码可提升商业数据安全性</span>
            </el-form-item>
            <el-form-item label="双重身份验证">
              <el-switch active-text="已开启" disabled />
            </el-form-item>
          </el-form>
        </el-card>

        <el-card shadow="hover" class="mt-20">
          <template #header>
            <div class="card-header">
              <span>操作日志 (最近5条)</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item timestamp="2026-01-20" placement="top">
              <p>登录系统 - 成功</p>
            </el-timeline-item>
            <el-timeline-item timestamp="2026-01-19" placement="top">
              <p>修改商品价格 - 西湖龙井</p>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

defineOptions({ name: 'AccountProfile' })

const userStore = useUserStore()

const roleLabel = computed(() => {
  const roleMap: Record<string, string> = {
    admin: '管理员',
    manager: '店长',
    employee: '普通员工'
  }
  return roleMap[userStore.userInfo?.role || ''] || '未知角色'
})

const roleType = computed(() => {
  const typeMap: Record<string, string> = {
    admin: 'danger',
    manager: 'warning',
    employee: ''
  }
  return typeMap[userStore.userInfo?.role || ''] || 'info'
})
</script>

<style lang="scss" scoped>
.profile-container {
  .user-card {
    text-align: center;
    .avatar-box {
      margin-top: 20px;
      margin-bottom: 20px;
    }
    .username {
      font-size: 22px;
      margin: 10px 0;
    }
    .role-tag {
      margin-bottom: 20px;
    }
  }

  .user-details {
    border-top: 1px solid #f0f0f0;
    padding-top: 20px;
    text-align: left;
    .detail-item {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
      font-size: 14px;
      .label {
        color: #909399;
      }
      .value {
        font-weight: 600;
        &.success { color: #67C23A; }
      }
    }
  }

  .tip {
    font-size: 12px;
    color: #909399;
    margin-left: 15px;
  }

  .mt-20 {
    margin-top: 20px;
  }
}
</style>
