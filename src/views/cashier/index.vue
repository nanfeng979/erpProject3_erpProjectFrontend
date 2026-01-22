<template>
  <div class="cashier-container">
    <div class="left-panel">
      <!-- 类别筛选（资源管理器风格） -->
      <div class="category-panel">
        <div class="panel-header">类别筛选</div>
        <el-tree
          ref="treeRef"
          :data="categoryTree"
          :props="{ label: 'name', children: 'children' }"
          node-key="id"
          highlight-current
          default-expand-all
          @node-click="handleCategoryClick"
        >
          <template #default="{ node, data }">
            <span class="custom-tree-node">
              <el-icon v-if="data.children && data.children.length"><Folder /></el-icon>
              <el-icon v-else><Document /></el-icon>
              <span style="margin-left: 5px">{{ node.label }}</span>
            </span>
          </template>
        </el-tree>
      </div>
      
      <!-- 商品网格展示 -->
      <div class="goods-panel">
        <div class="panel-header">商品选择</div>
        <div class="goods-grid" v-loading="loading">
          <div 
            v-for="item in filteredGoods" 
            :key="item.id" 
            class="goods-item"
            @click="addToCart(item)"
          >
            <div class="goods-name">{{ item.name }}</div>
            <div class="goods-price">¥{{ item.price }}</div>
            <div class="goods-stock">库: {{ item.stock }}</div>
          </div>
          <div v-if="filteredGoods.length === 0" class="empty-goods">
            暂无商品
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧结账组件 -->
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
              <el-button link type="danger" icon="Close" @click="removeFromCart($index)" />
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
            <el-radio-group v-model="checkoutForm.payMethod">
              <el-radio-button label="wechat">微信</el-radio-button>
              <el-radio-button label="alipay">支付宝</el-radio-button>
              <el-radio-button label="cash">现金</el-radio-button>
              <el-radio-button label="other">其它</el-radio-button>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="选择客户">
             <el-select 
              v-model="checkoutForm.customerId" 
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
            <el-input v-model="checkoutForm.remark" type="textarea" :rows="2" />
          </el-form-item>
          
          <el-button type="primary" class="checkout-btn" :loading="submitLoading" @click="handleCheckout">
            结账收款 ({{ cartItems.length }}件)
          </el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Folder, Document, Close } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCategoryTree, getGoodsList, type GoodsItem } from '@/api/goods'
import { getCustomerList, type CustomerItem } from '@/api/customer'
import { createOrder, type CreateOrderData } from '@/api/order'

defineOptions({ name: 'CashierIndex' })

// Data
const categoryTree = ref<any[]>([])
const allGoods = ref<GoodsItem[]>([])
const filteredGoods = ref<GoodsItem[]>([])
const loading = ref(false)
const currentCategoryId = ref<number | null>(null)

// Cart
interface CartItem extends GoodsItem {
  quantity: number
}
const cartItems = ref<CartItem[]>([])

// Checkout Form
const checkoutForm = reactive({
  payMethod: 'wechat' as 'wechat' | 'alipay' | 'cash' | 'other',
  customerId: undefined as number | undefined,
  remark: ''
})
const submitLoading = ref(false)

// Customer Search
const customerOptions = ref<CustomerItem[]>([])
const customerLoading = ref(false)

// Init
onMounted(async () => {
  await Promise.all([fetchCategories(), fetchAllGoods()])
  searchCustomer('') // Init customer list
})

async function fetchCategories() {
  const res = await getCategoryTree()
  categoryTree.value = res.data
}

async function fetchAllGoods() {
  loading.value = true
  try {
    const res = await getGoodsList({ pageSize: 9999 }) // Assume getting all for POS simplicity
    if (res.data && Array.isArray(res.data.list)) {
      allGoods.value = res.data.list
    } else if (Array.isArray(res.data)) { // Compatible with mock simple array
       allGoods.value = res.data
    }
    filteredGoods.value = allGoods.value
  } finally {
    loading.value = false
  }
}

// Category Filter Logic
function handleCategoryClick(data: any) {
  currentCategoryId.value = data.id
  // Filter logic: match category or sub-category
  const targetIds = getSubCategoryIds(data)
  filteredGoods.value = allGoods.value.filter(g => targetIds.includes(g.categoryId))
}

function getSubCategoryIds(node: any): number[] {
  let ids = [node.id]
  if (node.children) {
    node.children.forEach((child: any) => {
      ids = ids.concat(getSubCategoryIds(child))
    })
  }
  return ids
}

// Cart Logic
function addToCart(item: GoodsItem) {
  if (item.stock !== undefined && item.stock <= 0) {
    ElMessage.warning('库存不足')
    return
  }
  
  const existing = cartItems.value.find(c => c.id === item.id)
  if (existing) {
    if (existing.quantity >= (existing.stock || 9999)) {
      ElMessage.warning('库存不足')
      return
    }
    existing.quantity++
  } else {
    cartItems.value.push({ ...item, quantity: 1 })
  }
}

function removeFromCart(index: number) {
  cartItems.value.splice(index, 1)
}

const totalAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0).toFixed(2)
})

// Customer Search
async function searchCustomer(query: string) {
  customerLoading.value = true
  try {
    const res = await getCustomerList({ name: query, pageSize: 20 })
    customerOptions.value = res.data.list || []
  } finally {
    customerLoading.value = false
  }
}

// Checkout
async function handleCheckout() {
  if (cartItems.value.length === 0) {
    ElMessage.warning('购物车为空')
    return
  }

  try {
    await ElMessageBox.confirm(`确认收款 ¥${totalAmount.value}吗？`, '结账确认', {
      type: 'info'
    })
    
    submitLoading.value = true
    const orderData: CreateOrderData = {
      items: cartItems.value.map(i => ({
        goodsId: i.id!,
        name: i.name,
        price: i.price || 0,
        quantity: i.quantity
      })),
      totalAmount: parseFloat(totalAmount.value),
      payMethod: checkoutForm.payMethod,
      customerId: checkoutForm.customerId,
      remark: checkoutForm.remark
    }

    await createOrder(orderData)
    ElMessage.success('结账成功')
    
    // Clear and refresh
    cartItems.value = []
    checkoutForm.customerId = undefined
    checkoutForm.remark = ''
    await fetchAllGoods() // Refresh stock
    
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
.cashier-container {
  display: flex;
  height: calc(100vh - 100px); // Subtract header height roughly
  gap: 15px;
  padding: 15px;
  background-color: #f5f7fa;

  .left-panel {
    flex: 2;
    display: flex;
    gap: 15px;
    min-width: 0;

    .category-panel {
      width: 200px;
      background: #fff;
      border-radius: 4px;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      
      .el-tree {
        flex: 1;
        overflow-y: auto;
        padding: 5px;
      }
    }

    .goods-panel {
      flex: 1;
      background: #fff;
      border-radius: 4px;
      display: flex;
      flex-direction: column;
      min-width: 0;

      .goods-grid {
        flex: 1;
        padding: 15px;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        grid-auto-rows: 140px;
        gap: 15px;
        align-content: start;
        
        .goods-item {
          background: #fdfdfd;
          border: 1px solid #e4e7ed;
          border-radius: 4px;
          padding: 10px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: all 0.2s;
          
          &:hover {
            border-color: #409eff;
            box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
            transform: translateY(-2px);
          }

          .goods-name {
            font-weight: bold;
            font-size: 14px;
            color: #303133;
            overflow: hidden;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
          }
          
          .goods-price {
            color: #f56c6c;
            font-size: 16px;
            font-weight: bold;
          }
          
          .goods-stock {
            font-size: 12px;
            color: #909399;
          }
        }

        .empty-goods {
          grid-column: 1 / -1;
          text-align: center;
          color: #909399;
          margin-top: 50px;
        }
      }
    }
  }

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
}
</style>
