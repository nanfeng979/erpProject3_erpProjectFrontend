<template>
  <div class="right-panel">
    <div class="panel-header">收银台</div>
    
    <!-- 购物车列表 -->
    <div class="cart-list">
      <el-table :data="cartItems" height="100%" stripe style="width: 100%">
        <el-table-column prop="name" label="品名" show-overflow-tooltip />
        <el-table-column prop="quantity" label="数量" width="100">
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
import { ref, reactive, computed, onMounted } from 'vue'
import { Close } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCustomerList, type CustomerItem } from '@/api/customer'
import { createOrder, type CreateOrderData } from '@/api/order'
import type { GoodsItem } from '@/api/goods'

interface CartItem extends GoodsItem {
  quantity: number
}

const props = defineProps<{
  cartItems: CartItem[]
}>()

const emit = defineEmits<{
  (e: 'remove-from-cart', index: number): void
  (e: 'checkout-success'): void
}>()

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
})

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
}
</style>
