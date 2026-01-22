<template>
  <div class="right-panel" :class="{ 'is-maximized': isMaximized }">
    <div class="panel-header">
      <span>收银台</span>
      <div class="header-actions">
        <el-switch
          v-model="isScanEnabled"
          inline-prompt
          active-text="扫码中"
          inactive-text="常态"
          style="--el-switch-on-color: #13ce66; margin-right: 12px"
        />
        <el-tooltip :content="isMaximized ? '退出专注模式' : '专注扫码模式'" placement="bottom">
          <el-button 
            type="primary" 
            circle 
            :icon="isMaximized ? Close : FullScreen" 
            size="small"
            @click="toggleMaximize"
          />
        </el-tooltip>
      </div>
    </div>
    
    <!-- 购物车列表 -->
    <div class="cart-list">
      <el-table :data="cartItems" height="100%" stripe style="width: 100%">
        <el-table-column prop="name" label="品名" show-overflow-tooltip />
        <el-table-column prop="quantity" label="数量" width="120">
          <template #default="{ row }">
            <el-input-number 
              v-model="row.quantity" 
              :min="1" 
              :max="row.stock" 
              size="small" 
              style="width: 80px"
            />
          </template>
        </el-table-column>
        <el-table-column label="小计" width="80" align="right">
          <template #default="{ row }">
            {{ (row.price * row.quantity).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column width="50" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" icon="Close" @click="emit('remove-from-cart', $index)" />
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 结算表单 -->
    <div class="checkout-form">
      <div class="summary-row">
        <span>总计:</span>
        <span class="total-price">¥{{ totalAmount }}</span>
      </div>

      <el-form label-position="top">
        <el-form-item label="支付方式">
          <el-radio-group v-model="form.payMethod">
            <el-radio-button label="wechat">微信</el-radio-button>
            <el-radio-button label="alipay">支付宝</el-radio-button>
            <el-radio-button label="cash">现金</el-radio-button>
            <el-radio-button label="other">其它</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="选择客户">
          <el-select 
            v-model="form.customerId" 
            placeholder="散客" 
            clearable 
            filterable
            remote
            :remote-method="searchCustomer"
            :loading="customerLoading"
          >
            <el-option
              v-for="item in customerOptions"
              :key="item.id"
              :label="item.name + (item.phone ? ` (${item.phone})` : '')"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
        
        <el-button type="primary" class="checkout-btn" :loading="submitLoading" @click="handleCheckout">
          结账收款 ({{ cartItems.length }}件)
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { Close, FullScreen } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCustomerList, type CustomerItem } from '@/api/customer'
import { createOrder, type CreateOrderData } from '@/api/order'
import { getGoodsList, type GoodsItem } from '@/api/goods'

interface CartItem extends GoodsItem {
  quantity: number
}

const props = defineProps<{
  cartItems: CartItem[]
}>()

const emit = defineEmits<{
  (e: 'remove-from-cart', index: number): void
  (e: 'checkout-success'): void
  (e: 'add-to-cart', item: GoodsItem): void
}>()

// FullScreen Mode
const isMaximized = ref(false)

function toggleMaximize() {
  if (!isMaximized.value) {
    document.documentElement.requestFullscreen?.()
  } else {
    if (document.fullscreenElement) {
      document.exitFullscreen?.()
    }
  }
  isMaximized.value = !isMaximized.value
}

function handleFullscreenChange() {
  // 同步浏览器原生全屏状态
  isMaximized.value = !!document.fullscreenElement
}

// Scan Mode
const isScanEnabled = ref(true)
const scanBuffer = ref('')

// Form Data
const form = reactive({
  payMethod: 'wechat' as 'wechat' | 'alipay' | 'cash' | 'other',
  customerId: undefined as number | undefined,
  remark: ''
})

const submitLoading = ref(false)
const customerOptions = ref<CustomerItem[]>([])
const customerLoading = ref(false)

const totalAmount = computed(() => {
  return props.cartItems.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0).toFixed(2)
})

onMounted(() => {
  searchCustomer('')
  window.addEventListener('keydown', handleKeyDown)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})

async function handleKeyDown(e: KeyboardEvent) {
  if (!isScanEnabled.value) return

  // 排除正在输入的情况
  const target = e.target as HTMLElement
  if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
    return
  }

  // N键查看当前输入
  if (e.key.toLowerCase() === 'n') {
    e.preventDefault()
    ElMessageBox.alert(`当前已录入条码: ${scanBuffer.value || '空'}`, '扫码预览', {
      confirmButtonText: '确定'
    })
    return
  }

  // 只能是数字
  if (/^\d$/.test(e.key)) {
    scanBuffer.value += e.key
    if (scanBuffer.value.length === 13) {
      const barcode = scanBuffer.value
      scanBuffer.value = '' // 先清空，防止快速连续扫码
      await processBarcode(barcode)
    }
  }
}

async function processBarcode(barcode: string) {
  try {
    const res = await getGoodsList({ barcode })
    let list: GoodsItem[] = []
    // @ts-ignore
    if (res.data && Array.isArray(res.data.list)) {
    // @ts-ignore
      list = res.data.list
    } else if (Array.isArray(res.data)) {
      list = res.data
    }

    if (list.length > 0) {
    // @ts-ignore
      emit('add-to-cart', list[0])
    // @ts-ignore
      ElMessage.success(`扫码添加: ${list[0].name}`)
    } else {
      ElMessage.error(`识别到未知商品: ${barcode}`)
    }
  } catch (error) {
    ElMessage.error('条码库查询失败')
  }
}

async function searchCustomer(query: string) {
  customerLoading.value = true
  try {
    const res = await getCustomerList({ name: query, pageSize: 20 })
    customerOptions.value = res.data.list || []
  } finally {
    customerLoading.value = false
  }
}

async function handleCheckout() {
  if (props.cartItems.length === 0) {
    ElMessage.warning('购物车为空')
    return
  }

  try {
    await ElMessageBox.confirm(`确认收款 ¥${totalAmount.value}吗？`, '结账确认', {
      type: 'info'
    })
    
    submitLoading.value = true
    const orderData: CreateOrderData = {
      items: props.cartItems.map(i => ({
        goodsId: i.id!,
        name: i.name,
        price: i.price || 0,
        quantity: i.quantity
      })),
      totalAmount: parseFloat(totalAmount.value),
      payMethod: form.payMethod,
      customerId: form.customerId,
      remark: form.remark
    }

    await createOrder(orderData)
    ElMessage.success('结账成功')
    
    // Reset form
    form.customerId = undefined
    form.remark = ''
    
    emit('checkout-success')
    
  } catch (error: any) {
    if (error !== 'cancel') {
        ElMessage.error(error.message || '结账失败')
    }
  } finally {
    submitLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.right-panel {
  flex: 1;
  min-width: 350px;
  max-width: 450px;
  background: #fff;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &.is-maximized {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    max-width: none;
    z-index: 3000;
    border-radius: 0;
    display: grid;
      grid-template-columns: 1fr 400px;
      grid-template-rows: auto 1fr auto;
    background: #f5f7fa;

      .panel-header {
        grid-column: 2;
        grid-row: 1;
        border-left: 1px solid #ebeef5;
        position: sticky;
        top: 0;
        z-index: 2;
        background: #fafafa;
      }

    .cart-list {
      grid-column: 1;
        grid-row: 1 / 4;
      border-bottom: none;
      background: #fff;
    }

    .checkout-form {
      grid-column: 2;
        grid-row: 3;
      border-left: 1px solid #ebeef5;
        position: sticky;
        bottom: 0;
        background: #fff;
        box-shadow: 0 -2px 8px rgba(0,0,0,0.04);
        z-index: 1;
        padding-bottom: 10px;
    }
  }

  .cart-list {
    flex: 1;
    border-bottom: 1px solid #ebeef5;
    overflow: hidden;
  }

  .checkout-form {
    padding: 15px;
    background: #fff;

    .summary-row {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .total-price {
        color: #f56c6c;
        font-size: 24px;
      }
    }
    
    .checkout-btn {
      width: 100%;
      height: 44px;
      font-size: 16px;
      margin-top: 10px;
    }
  }
}

.panel-header {
  padding: 10px 15px;
  border-bottom: 1px solid #ebeef5;
  font-weight: bold;
  color: #606266;
  background-color: #fafafa;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-actions {
    display: flex;
    align-items: center;
  }
}
</style>
