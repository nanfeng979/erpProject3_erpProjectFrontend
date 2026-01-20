<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>创建子账户</span>
        </div>
      </template>
      <el-alert
        v-if="canCreate"
        type="info"
        :closable="false"
        title="权限说明"
        description="管理员可为店长与普通员工开通账户，店长仅可新增普通员工。"
        show-icon
        class="permission-hint"
      />

      <div v-if="!canCreate" class="no-permission">
        <el-result icon="warning" title="无权限" sub-title="您当前的角色无法创建子账户" />
      </div>

      <el-form
        v-else
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="account-form"
        v-loading="loading"
        element-loading-text="正在执行商业安全开户..."
        element-loading-background="rgba(255, 255, 255, 0.8)"
      >
        <el-form-item label="账户名称" prop="username">
          <el-input v-model="form.username" placeholder="建议使用：姓名+岗位 (如 张三-店助)" />
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入复杂密码" />
        </el-form-item>
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" show-password placeholder="请再次确认密码" />
        </el-form-item>

        <el-form-item label="权限角色" prop="role">
          <el-select v-model="form.role" placeholder="选择职能角色" class="full-width">
            <el-option 
              v-for="role in availableRoles" 
              :key="role.value" 
              :label="role.label" 
              :value="role.value" 
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="onSubmit(formRef)">确认并创建账户</el-button>
          <el-button @click="resetForm(formRef)">重置输入</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore, type UserRole } from '@/store/user'

defineOptions({ name: 'AccountCreate' })
import { createChildAccount } from '@/api/account'

const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

type CreateFormModel = {
  username: string
  password: string
  confirmPassword: string
  role: '' | UserRole
}

const form = reactive<CreateFormModel>({
  username: '',
  password: '',
  confirmPassword: '',
  role: ''
})

const canCreate = computed(() => {
  return userStore.userInfo && ['admin', 'manager'].includes(userStore.userInfo.role)
})

const availableRoles = computed<Array<{ label: string; value: UserRole }>>(() => {
  const currentRole = userStore.userInfo?.role
  if (currentRole === 'admin') {
    return [
      { label: '店长', value: 'manager' as UserRole },
      { label: '普通员工', value: 'employee' as UserRole }
    ]
  } else if (currentRole === 'manager') {
    return [
      { label: '普通员工', value: 'employee' as UserRole }
    ]
  }
  return []
})

const validatePass2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== form.password) {
    callback(new Error('两次输入密码不一致!'))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  username: [{ required: true, message: '请输入账户名称', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  confirmPassword: [{ validator: validatePass2, trigger: 'blur', required: true }],
  role: [{ required: true, message: '请选择权限角色', trigger: 'change' }]
})

const onSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      loading.value = true
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        await createChildAccount({
          username: form.username,
          password: form.password,
          role: form.role as UserRole
        })
        
        ElMessage.success('账户创建成功')
        formEl.resetFields()
      } catch (error: any) {
        ElMessage.error(error.message || '注册不成功: 未知错误')
      } finally {
        loading.value = false
      }
    }
  })
}

const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.account-form {
  max-width: 500px;
  margin-top: 20px;
}

.permission-hint {
  margin-bottom: 16px;
}

.no-permission {
  padding: 60px 0;
}
</style>
