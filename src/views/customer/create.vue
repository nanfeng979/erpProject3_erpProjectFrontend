<template>
  <div class="customer-create-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑客户' : '新增客户' }}</span>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="customer-form"
      >
        <el-form-item label="客户姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入客户姓名" />
        </el-form-item>
        
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        
        <el-form-item label="联系地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入联系地址" />
        </el-form-item>
        
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>

        <!-- 预留扩展字段插槽 -->
        <div class="extra-fields-section" v-if="Object.keys(form.extraFields).length > 0">
          <el-divider content-position="left">扩展信息</el-divider>
          <el-form-item 
            v-for="(val, key) in form.extraFields" 
            :key="key" 
            :label="key"
          >
            <el-input v-model="form.extraFields[key]" />
          </el-form-item>
        </div>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="submitForm">
            {{ isEdit ? '保存修改' : '立即创建' }}
          </el-button>
          <el-button @click="cancelForm">{{ isEdit ? '取消' : '重置' }}</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">

import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createCustomer, getCustomerDetail, updateCustomer } from '@/api/customer'
import { useTagsViewStore } from '@/store/tagsView'

defineOptions({ name: 'CustomerCreate' })

const route = useRoute()
const router = useRouter()
const tagsViewStore = useTagsViewStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const isEdit = computed(() => !!route.params.id)

const form = reactive({
  id: undefined as number | undefined,
  name: '',
  phone: '',
  address: '',
  remark: '',
  extraFields: {} as Record<string, any>
})

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入客户姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
})

onMounted(async () => {
  if (isEdit.value) {
    await fetchDetail()
  }
})

async function fetchDetail() {
  const id = Number(route.params.id)
  try {
    const res = await getCustomerDetail(id)
    const data = res.data
    form.id = data.id
    form.name = data.name
    form.phone = data.phone || ''
    form.address = data.address || ''
    form.remark = data.remark || ''
    form.extraFields = data.extraFields || {}
  } catch (error) {
    console.error(error)
  }
}

async function submitForm() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        if (isEdit.value) {
          await updateCustomer(form.id!, form)
          ElMessage.success('客户信息更新成功')
        } else {
          await createCustomer(form)
          ElMessage.success('客户创建成功')
        }
        closeForm()
      } catch (error: any) {
        if (error.code === 403) {
          ElMessage.error(error.message || '您没有权限操作此客户')
        } else {
          ElMessage.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
        }
      } finally {
        loading.value = false
      }
    }
  })
}

function cancelForm() {
  if (isEdit.value) {
    closeForm()
  } else {
    form.name = ''
    form.phone = ''
    form.address = ''
    form.remark = ''
    form.extraFields = {}
    formRef.value?.clearValidate()
  }
}

function closeForm() {
  router.back()
  // 关闭当前标签页并删除tag
  const currentPath = router.currentRoute.value.fullPath
  // 删除tag
  tagsViewStore.delView({ path: currentPath })
}

</script>

<style lang="scss" scoped>
.customer-create-container {
  padding: 20px;
  .customer-form {
    max-width: 600px;
    margin-top: 20px;
  }
  .extra-fields-section {
    margin-bottom: 22px;
  }
}
</style>
