<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑商品' : '新增商品' }}</span>
          <el-button v-if="isEdit" type="info" link @click="$router.back()">返回</el-button>
        </div>
      </template>
      <el-form 
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="goods-form"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="所属类别" prop="categoryId">
          <el-tree-select
            v-model="form.categoryId"
            :data="categoryOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            check-strictly
            placeholder="请选择商品类别"
            style="width: 100%"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="10">
            <el-form-item label="进货价格" prop="purchasePrice">
              <el-input-number 
                v-model="form.purchasePrice" 
                :precision="2" 
                :step="getStep(form.purchasePrice)" 
                :min="0" 
                class="price-input"
                placeholder="可选，未填为0"
                @focus="handleInputNumberFocus"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="销售价格" prop="price">
              <div class="price-with-profit">
                <el-input-number 
                  v-model="form.price" 
                  :precision="2" 
                  :step="getStep(form.price)" 
                  :min="0"
                  class="price-input"
                  placeholder="可选，未填为0"
                  @focus="handleInputNumberFocus"
                />
              </div>
            </el-form-item>
          </el-col>
                <div class="profit-info" style="margin-left:4px;">
                  <div :class="{'profit-negative': profitValue < 0}">利润：{{ profitValueText }}</div>
                  <div :class="{'profit-negative': profitValue < 0}">利润率：{{ profitRateText }}</div>
                </div>
        </el-row>

        <el-form-item label="库存数量" prop="stock">
          <div class="stock-with-scan">
            <el-input-number 
              v-model="form.stock" 
              :precision="0" 
              :step="1" 
              :min="0" 
              class="stock-input"
              placeholder="可选，未填为0"
              @focus="handleInputNumberFocus"
            />
              <el-tooltip content="扫码条形码新增库存">
                <el-button type="default" @click="goToBarcodeStock" size="small" class="scan-btn">
                  <el-icon><Plus /></el-icon>
                </el-button>
              </el-tooltip>
          </div>
        </el-form-item>

        <el-form-item label="条形码" prop="barcode">
          <el-input 
            v-model="form.barcode" 
            placeholder="可选，13位条形码"
            maxlength="13"
            show-word-limit
            :readonly="barcodeLocked"
          >
            <template #append>
              <template v-if="form.barcode && form.barcode.length === 13">
                <el-tooltip :content="barcodeLocked ? '点击解锁编辑' : '点击锁定'">
                  <el-button @click="toggleBarcodeLock" circle size="small">
                    <el-icon v-if="barcodeLocked"><Lock /></el-icon>
                    <el-icon v-else><Unlock /></el-icon>
                  </el-button>
                </el-tooltip>
              </template>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="商品备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入商品备注"
            :rows="3"
          />
        </el-form-item>

        <!-- 预留扩展字段插槽 -->
        <slot name="extra-fields"></slot>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="onSubmit">
            {{ isEdit ? '确认修改' : '立即创建' }}
          </el-button>
          <el-button @click="resetForm">{{ isEdit ? '还原' : '重置' }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 让 el-input-number 获取焦点时全选内容
function handleInputNumberFocus(e: FocusEvent) {
  const input = (e.target as HTMLElement).querySelector?.('input') || e.target as HTMLInputElement
  if (input && typeof input.select === 'function') {
    input.select()
  }
}

import { ref, reactive, onMounted, watch, computed } from 'vue'
import { Lock, Unlock, Plus } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createGoods, updateGoods, getGoodsDetail, getCategoryTree, type GoodsItem } from '@/api/goods'
import { useTagsViewStore } from '@/store/tagsView'

defineOptions({ name: 'GoodsCreate' })

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const isEdit = ref(false)
const goodsId = ref<number>()
const categoryOptions = ref<any[]>([])
const tagsViewStore = useTagsViewStore()

const form = reactive<GoodsItem>({
  name: '',
  categoryId: undefined as any, // Initial value
  purchasePrice: -1,
  price: -1,
  stock: -1,
  barcode: '',
  remark: ''
})

// 记录初始值
let initialForm = {} as GoodsItem
function recordInitialForm() {
  initialForm = JSON.parse(JSON.stringify(form))
}

// 条形码锁定逻辑
const barcodeLocked = ref(false)
let barcodeLockAuto = true // 是否允许自动锁定

watch(() => form.barcode, (val, oldVal) => {
  if (barcodeLockAuto) {
    if (val && !oldVal) {
      barcodeLocked.value = true
    }
    if (!val) {
      barcodeLocked.value = false
      barcodeLockAuto = true // 清空时恢复自动锁定
    }
  }
})

const toggleBarcodeLock = () => {
  if (form.barcode) {
    barcodeLocked.value = !barcodeLocked.value
    barcodeLockAuto = false // 用户手动切换后不再自动锁定
  }
}

const profitValue = computed(() => {
  const purchase = Number(form.purchasePrice) || 0
  const sale = Number(form.price) || 0
  return sale - purchase
})

const profitValueText = computed(() => {
  if (!form.price && !form.purchasePrice) return '--'
  return profitValue.value.toFixed(2)
})

const profitRateText = computed(() => {
  const purchase = Number(form.purchasePrice) || 0
  if (purchase <= 0) return '--'
  return `${((profitValue.value / purchase) * 100).toFixed(2)}%`
})

// 根据当前值决定步进大小：小金额 -> 小步进，金额越大步进越大
const STEP_RULES = [
  { limit: 50, step: 0.5 },
  { limit: 100, step: 1 },
  { limit: 500, step: 5 },
  { limit: 1000, step: 10 },
]

const getStep = (val?: number) => {
  const v = Math.abs(val ?? 0)
  for (const r of STEP_RULES) {
    if (v < r.limit) return r.step
  }
  return 50
}


const validateBarcode = (_rule: any, value: string, callback: any) => {
  if (value && value.length !== 13) {
    callback(new Error('条形码必须为13位'))
  } else if (value && !/^\d+$/.test(value)) {
    callback(new Error('条形码必须为数字'))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择所属类别', trigger: 'change' }
  ],
  purchasePrice: [],
  price: [],
  stock: [],
  barcode: [
    { validator: validateBarcode, trigger: 'blur' }
  ]
})

onMounted(async () => {
  await fetchCategoryTree()
  checkBarcodeFromQuery()
  await checkEditMode()
  recordInitialForm()
})

const checkBarcodeFromQuery = () => {
  const queryBarcode = route.query.barcode as string
  if (queryBarcode) {
    form.barcode = queryBarcode
  }
}

const checkEditMode = async () => {
  const id = route.params.id
  if (id) {
    isEdit.value = true
    goodsId.value = Number(id)
    await fetchGoodsDetail()
  }
}

const fetchGoodsDetail = async () => {
  if (!goodsId.value) return
  loading.value = true
  try {
    const res = await getGoodsDetail(goodsId.value)
    if (res.code === 200) {
      Object.assign(form, res.data)
    }
  } catch (error) {
    console.error('获取商品详情失败', error)
    ElMessage.error('无法获取商品详情')
  } finally {
    loading.value = false
  }
}

const fetchCategoryTree = async () => {
  try {
    const res = await getCategoryTree()
    categoryOptions.value = res.data
  } catch (error) {
    console.error('获取类别失败', error)
  }
}

const onSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        let res: any
        if (isEdit.value && goodsId.value) {
          res = await updateGoods(goodsId.value, form)
        } else {
          res = await createGoods(form)
        }

        if (res.code === 200) {
          ElMessage.success(isEdit.value ? '商品修改成功' : '商品创建成功')
          if (isEdit.value) {
            router.push('/goods/list')
            // 关闭当前标签页并删除tag
            const currentPath = router.currentRoute.value.fullPath
            // 删除tag
            tagsViewStore.delView({ path: currentPath })
          } else {
            resetForm()
          }
        } else {
          ElMessage.error(res.message || (isEdit.value ? '修改失败' : '创建失败'))
        }
      } catch (error) {
        console.error(error)
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
  // 还原为初始值
  Object.assign(form, JSON.parse(JSON.stringify(initialForm)))
}

const goToBarcodeStock = () => {
  router.push('/goods/barcode-stock')
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.goods-form {
  max-width: 800px;
  margin-top: 20px;
}
.price-input {
  width: 200px;
}
.price-with-profit {
  display: flex;
  align-items: center;
  gap: 12px;
}
.profit-info {
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
  white-space: nowrap;
}
.profit-negative {
  color: #f56c6c;
}
.stock-with-scan {
  display: flex;
  align-items: center;
  gap: 8px;
}
.stock-input {
  width: 200px;
}
.scan-btn {
  padding: 2px 4px;
  min-width: 24px;
  height: 24px;
  border-radius: 3px;
  box-shadow: none;
  border-color: #e4e7ed;
  background: #f5f7fa;
  color: #909399;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
