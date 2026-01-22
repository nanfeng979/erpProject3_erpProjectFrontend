<template>
  <div class="goods-panel">
    <div class="panel-header">商品选择</div>
    <div class="goods-grid" v-loading="loading">
      <!-- 置顶商品 -->
      <template v-if="topGoods.length">
        <div 
          v-for="item in topGoods" 
          :key="'top-' + item.id" 
          class="goods-item"
          @click="emit('add-to-cart', item)"
        >
          <div class="goods-name">{{ item.name }}</div>
          <div class="goods-price">¥{{ item.price }}</div>
          <div class="goods-stock">库: {{ item.stock }}</div>
        </div>
        <div class="goods-divider"><span>—— 其它商品 ——</span></div>
      </template>
      <!-- 其它商品 -->
      <div 
        v-for="item in restGoods" 
        :key="'rest-' + item.id" 
        class="goods-item"
        @click="emit('add-to-cart', item)"
      >
        <div class="goods-name">{{ item.name }}</div>
        <div class="goods-price">¥{{ item.price }}</div>
        <div class="goods-stock">库: {{ item.stock }}</div>
      </div>
      <div v-if="!topGoods.length && !restGoods.length" class="empty-goods">
        暂无商品
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GoodsItem } from '@/api/goods'

const props = defineProps<{
  topGoods: GoodsItem[]
  restGoods: GoodsItem[]
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'add-to-cart', item: GoodsItem): void
}>()
</script>

<style lang="scss" scoped>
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

    .goods-divider {
      grid-column: 1 / -1;
      text-align: center;
      color: #bbb;
      margin: 10px 0 10px 0;
      font-size: 13px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      
      span {
        background: #fff;
        padding: 0 10px;
        z-index: 1;
      }
      &::before {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 1px;
        background: #e4e7ed;
        z-index: 0;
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
