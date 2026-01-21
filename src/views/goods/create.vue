<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>新增商品</span>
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
          <el-col :span="12">
            <el-form-item label="进货价格" prop="purchasePrice">
              <el-input-number 
                v-model="form.purchasePrice" 
                :precision="2" 
                :step="0.1" 
                :min="0" 
                style="width: 100%"
                placeholder="可选，未填为0"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售价格" prop="price">
              <el-input-number 
                v-model="form.price" 
                :precision="2" 
                :step="0.1" 
                :min="0" 
                style="width: 100%"
                placeholder="可选，未填为0"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="库存数量" prop="stock">
          <el-input-number 
            v-model="form.stock" 
            :precision="0" 
            :step="1" 
            :min="0" 
            style="width: 100%"
            placeholder="可选，未填为0"
          />
        </el-form-item>

        <el-form-item label="条形码" prop="barcode">
          <el-input 
            v-model="form.barcode" 
            placeholder="可选，13位条形码"
            maxlength="13"
            show-word-limit
          />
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
          <el-button type="primary" :loading="loading" @click="onSubmit">立即创建</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">

import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createGoods, getCategoryTree, type GoodsItem } from '@/api/goods'

defineOptions({ name: 'GoodsCreate' })

const formRef = ref<FormInstance>()
const loading = ref(false)
const categoryOptions = ref<any[]>([])

const form = reactive<GoodsItem>({
  name: '',
  categoryId: undefined as any, // Initial value
  purchasePrice: -1,
  price: -1,
  stock: -1,
  barcode: '',
  remark: ''
})

const validateBarcode = (rule: any, value: string, callback: any) => {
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
})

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
        const res: any = await createGoods(form)
        if (res.code === 200) {
          ElMessage.success('商品创建成功')
          resetForm()
        } else {
          ElMessage.error(res.message || '创建失败')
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
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
