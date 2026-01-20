<template>
  <div class="home-landing">
    <div class="brand-area">
      <div class="brand-logo">ERP</div>
      <h1>欢迎使用 ERP 中台</h1>
      <p>请选择左侧系统模块以开始业务操作</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Home' })

// Home landing placeholder
</script>

<style scoped>
.home-landing {
  min-height: 60vh;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  color: #303133;
}

.brand-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.brand-logo {
  width: 96px;
  height: 96px;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
  box-shadow: 0 12px 24px rgba(64, 158, 255, 0.25);
}

h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
}

p {
  margin: 0;
  color: #909399;
}
</style>
