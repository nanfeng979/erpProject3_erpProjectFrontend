<template>
  <div class="app-container">
    <el-card class="barcode-card">
      <template #header>
        <div class="card-header">
          <span>扫码快速增库</span>
          <el-tag type="info">每输入13位条形码将自动执行</el-tag>
        </div>
      </template>
      
      <div class="scan-area">

        <el-input
          ref="barcodeInput"
          v-model="barcode"
          placeholder="请扫描或输入13位商品条形码"
          size="large"
          class="barcode-input"
          @input="handleInput"
          @keyup.enter="manualSubmit"
          clearable
        >
          <template #prefix>
            <el-icon><Reading /></el-icon>
          </template>
          <template #suffix>
            <span v-if="barcode.length > 0" class="barcode-len-tip">{{ barcode.length }}/13</span>
          </template>
        </el-input>

        <div v-if="loading" class="loading-status">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>正在查询并更新库存...</span>
        </div>

        <div v-if="lastResult" class="result-status" :class="lastResult.type">
          <el-alert
            :title="lastResult.message"
            :type="lastResult.type"
            :description="lastResult.subMessage"
            show-icon
            :closable="false"
          />
        </div>
      </div>

      <div class="tips">
        <h4>操作说明：</h4>
        <ul>
          <li>确认为 13 位标准 EAN 条形码。</li>
          <li>如果系统中存在该商品，库存将自动 <b>+1</b>。</li>
          <li>如果系统未找到该条形码，将自动跳转至“新增商品”页面。</li>
          <li>保持输入框聚焦即可连续扫码。</li>
        </ul>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Reading, Loading } from '@element-plus/icons-vue'
import { incrementStockByBarcode } from '@/api/goods'

defineOptions({ name: 'GoodsBarcodeStock' })

const router = useRouter()
const barcode = ref('')
const barcodeInput = ref<any>(null)
const loading = ref(false)
const lastResult = ref<{ type: 'success' | 'warning' | 'error', message: string, subMessage?: string } | null>(null)

onMounted(() => {
  focusInput()
})

onActivated(() => {
  barcode.value = ''
  lastResult.value = null
  loading.value = false
  focusInput()
})

const focusInput = () => {
  nextTick(() => {
    barcodeInput.value?.focus()
  })
}

const handleInput = (val: string) => {
  // 过滤非数字
  barcode.value = val.replace(/\D/g, '')
  
  if (barcode.value.length === 13) {
    executeIncrement(barcode.value)
  }
}

const manualSubmit = () => {
  if (barcode.value.length === 13) {
    executeIncrement(barcode.value)
  } else if (barcode.value.length > 0) {
    ElMessage.warning('请输入13位条形码')
  }
}

const executeIncrement = async (code: string) => {
  if (loading.value) return
  loading.value = true
  lastResult.value = null
  
  try {
    const res = await incrementStockByBarcode(code)
    if (res.code === 200) {
      lastResult.value = {
        type: 'success',
        message: `操作成功：${res.data.name}`,
        subMessage: `当前库存已更新为: ${res.data.stock}`
      }
      ElMessage.success(`库存已增加: ${res.data.name}`)
      barcode.value = '' // 清空输入框以便下次扫码
    } else {
      // 实际上后端如果反回404会被下面catch捕获，但这里也处理下非200
      handleNotFound(code, res.message || '未知错误')
    }
  } catch (error: any) {
    console.error('扫码增库失败', error)
    if (error.response && error.response.status === 404) {
      handleNotFound(code, '未找到匹配商品')
    } else {
      lastResult.value = {
        type: 'error',
        message: '接口请求失败',
        subMessage: error.message || '未知错误'
      }
    }
  } finally {
    loading.value = false
    focusInput()
  }
}

const handleNotFound = (code: string, msg: string) => {
  lastResult.value = {
    type: 'warning',
    message: msg,
    subMessage: '正在跳转至新增商品页面...'
  }
  ElMessage.warning(`${msg}，准备新增商品`)
  
  setTimeout(() => {
    router.push({
      path: '/goods/create',
      query: { barcode: code }
    })
  }, 1000)
}
</script>

<style scoped lang="scss">
.app-container {
  padding: 20px;
  display: flex;
  justify-content: center;
}
.barcode-card {
  width: 100%;
  max-width: 600px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.scan-area {
  padding: 40px 0;
  text-align: center;
}
.barcode-input {
  width: 100%;
  max-width: 500px;
  margin-bottom: 20px;
  :deep(.el-input__inner) {
    font-size: 24px;
    height: 60px;
    text-align: center;
    letter-spacing: 4px;
    font-family: monospace;
  }
  .barcode-len-tip {
    color: #999;
    font-size: 15px;
    margin-left: 8px;
    min-width: 38px;
    display: inline-block;
    text-align: right;
  }
}
.loading-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #409eff;
  margin-bottom: 20px;
}
.result-status {
  margin-top: 20px;
}
.tips {
  margin-top: 30px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 4px;
  color: #606266;
  h4 {
    margin-top: 0;
    margin-bottom: 10px;
  }
  ul {
    margin: 0;
    padding-left: 20px;
    li {
      margin-bottom: 5px;
    }
  }
}
</style>
