<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-logo">
        <el-icon size="40" color="#409EFF"><Shop /></el-icon>
        <h2>ERP 智能商业管理系统</h2>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        label-position="top"
      >
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入您的账号"
            prefix-icon="User"
          />
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            show-password
            placeholder="请输入密码"
            prefix-icon="Lock"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <div class="login-options">
          <el-checkbox v-model="rememberMe">记住账号</el-checkbox>
          <el-button type="primary" link>忘记密码？</el-button>
        </div>

        <el-button
          :loading="loading"
          type="primary"
          class="login-btn"
          @click="handleLogin"
        >
          立即登录
        </el-button>
      </el-form>
      
      <div class="login-footer">
        <p>© 2026 ERP Management System. All rights reserved.</p>
      </div>
    </div>
    
    <!-- 背景装饰 -->
    <div class="bg-decoration top-right"></div>
    <div class="bg-decoration bottom-left"></div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Shop } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref()
const loading = ref(false)
const rememberMe = ref(false)

// 记住账号逻辑：页面加载时尝试读取localStorage
const savedUsername = localStorage.getItem('erp-remember-username')
if (savedUsername) {
  rememberMe.value = true
}

const loginForm = reactive({
  username: savedUsername || '',
  password: ''
})

const loginRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        await userStore.login(loginForm.username, loginForm.password)
        // 记住账号逻辑
        if (rememberMe.value) {
          localStorage.setItem('erp-remember-username', loginForm.username)
        } else {
          localStorage.removeItem('erp-remember-username')
        }
        ElMessage.success('欢迎回来')
        router.push('/')
      } catch (error: any) {
        ElMessage.error('登录失败，请检查账号密码')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f2f5;
  position: relative;
  overflow: hidden;

  .login-box {
    width: 420px;
    padding: 45px 35px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
    z-index: 10;
    
    .login-logo {
      text-align: center;
      margin-bottom: 30px;
      h2 {
        margin-top: 15px;
        color: #303133;
        font-size: 22px;
        letter-spacing: 1px;
      }
    }

    .login-form {
      .login-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
      }
      .login-btn {
        width: 100%;
        height: 45px;
        font-size: 16px;
        border-radius: 8px;
      }
    }

    .login-footer {
      margin-top: 40px;
      text-align: center;
      color: #909399;
      font-size: 12px;
    }
  }

  .bg-decoration {
    position: absolute;
    width: 600px;
    height: 600px;
    background: radial-gradient(circle, rgba(64,158,255,0.1) 0%, rgba(255,255,255,0) 70%);
    border-radius: 50%;
    z-index: 1;
    
    &.top-right {
      top: -200px;
      right: -200px;
    }
    &.bottom-left {
      bottom: -200px;
      left: -200px;
    }
  }
}
</style>
