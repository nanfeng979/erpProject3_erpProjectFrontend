<template>
  <div class="cashier-container">
    <div class="left-panel">
      <!-- 类别筛选 -->
      <CategoryPanel 
        :data="categoryTree" 
        @node-click="handleCategoryClick" 
      />
      
      <!-- 商品网格展示 -->
      <GoodsPanel 
        :top-goods="filteredGoodsTop" 
        :rest-goods="filteredGoodsRest" 
        :loading="loading" 
        @add-to-cart="addToCart" 
      />
    </div>

    <!-- 右侧结账组件 -->
    <CheckoutPanel 
      :cart-items="cartItems" 
      @remove-from-cart="removeFromCart" 
      @add-to-cart="addToCart"
      @checkout-success="handleCheckoutSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCategoryTree, getGoodsList, type GoodsItem } from '@/api/goods'
import CategoryPanel from './components/CategoryPanel.vue'
import GoodsPanel from './components/GoodsPanel.vue'
import CheckoutPanel from './components/CheckoutPanel.vue'

defineOptions({ name: 'CashierIndex' })

// Data
const categoryTree = ref<any[]>([])
const allGoods = ref<GoodsItem[]>([])
const filteredGoodsTop = ref<GoodsItem[]>([])
const filteredGoodsRest = ref<GoodsItem[]>([])
const loading = ref(false)
const activeCategoryId = ref<number | null>(null)

// Cart
interface CartItem extends GoodsItem {
  quantity: number
}
const cartItems = ref<CartItem[]>([])

// Init
onMounted(async () => {
  await Promise.all([fetchCategories(), fetchAllGoods()])
})

async function fetchCategories() {
  const res = await getCategoryTree()
  categoryTree.value = res.data
}

async function fetchAllGoods() {
  loading.value = true
  try {
    const res = await getGoodsList({ pageSize: 9999 })
    // @ts-ignore
    if (res.data && Array.isArray(res.data.list)) {
      // @ts-ignore
      allGoods.value = res.data.list
    } else if (Array.isArray(res.data)) {
       allGoods.value = res.data
    }
    // 默认全部商品展示
    filteredGoodsTop.value = []
    filteredGoodsRest.value = allGoods.value
  } finally {
    loading.value = false
  }
}

// Category Filter Logic
function handleCategoryClick(data: any) {
  if (activeCategoryId.value === data.id) {
    // 再次点击同类别，取消置顶
    activeCategoryId.value = null
    filteredGoodsTop.value = []
    filteredGoodsRest.value = allGoods.value
    return
  }
  activeCategoryId.value = data.id
  const targetIds = getSubCategoryIds(data)
  filteredGoodsTop.value = allGoods.value.filter(g => targetIds.includes(g.categoryId))
  filteredGoodsRest.value = allGoods.value.filter(g => !targetIds.includes(g.categoryId))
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

function handleCheckoutSuccess() {
  cartItems.value = []
  fetchAllGoods() // Refresh stock
}
</script>

<style lang="scss" scoped>
.cashier-container {
  display: flex;
  height: calc(100vh - 100px);
  gap: 15px;
  padding: 15px;
  background-color: #f5f7fa;

  .left-panel {
    flex: 2;
    display: flex;
    gap: 15px;
    min-width: 0;
  }
}
</style>
