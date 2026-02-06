<template>
  <div class="launcher-container">
    <h1>ERP 系统启动器</h1>
    <div class="status-box">
      <p>后端服务状态: 
        <el-tag :type="backendReady ? 'success' : 'warning'" size="large">
          {{ backendReady ? '运行中 (Ready)' : '启动中 (Starting...)' }}
        </el-tag>
      </p>
      
      <p v-if="!backendReady" class="tip">
        正在连接后端服务 (127.0.0.1:8000)...<br>
        如果是首次启动，可能需要几秒钟。
      </p>
    </div>

    <div class="actions">
        <el-button type="primary" size="large" :disabled="!backendReady" @click="enterSystem">
            进入系统
        </el-button>
        <el-button v-if="!backendReady" @click="checkStatus">
            刷新状态
        </el-button>
        <el-button v-if="!backendReady" @click="retryStart" type="info">
            重试启动
        </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const backendReady = ref(false)
let checkInterval: any = null

const checkStatus = async () => {
    try {
        // @ts-ignore
        if (window.electronAPI) {
            // @ts-ignore
            const ready = await window.electronAPI.checkBackendStatus()
            backendReady.value = ready
        } else {
            // Browser Dev Mode fallback
           await checkHttpDirectly()
        }
    } catch (e) {
        console.error("Status check failed", e)
    }
    
    if (backendReady.value && checkInterval) {
        clearInterval(checkInterval)
    }
}

const checkHttpDirectly = async () => {
     try {
        await fetch('http://127.0.0.1:8000/', { mode: 'no-cors' }) // verify connectivity
        backendReady.value = true
    } catch (e) {
        backendReady.value = false
    }
}

const retryStart = () => {
    // @ts-ignore
    if (window.electronAPI) window.electronAPI.retryStartBackend()
}

const enterSystem = () => {
    router.push('/dashboard')
}

onMounted(() => {
    checkStatus()
    checkInterval = setInterval(checkStatus, 3000)
})

onUnmounted(() => {
    if (checkInterval) clearInterval(checkInterval)
})
</script>

<style scoped>
.launcher-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    background-color: #f0f2f5;
    font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}
.status-box {
    margin: 30px 0;
    text-align: center;
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
.tip {
    margin-top: 10px;
    color: #909399;
    font-size: 14px;
}
.actions {
    display: flex;
    gap: 15px;
}
</style>
