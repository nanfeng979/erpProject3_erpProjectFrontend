<template>
  <div class="tags-view-container">
    <div class="tags-wrapper">
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        :to="{ path: tag.path, query: tag.query }"
        class="tags-view-item"
        :class="isActive(tag) ? 'active' : ''"
      >
        {{ tag.title }}
        <el-icon v-if="tag.path !== '/dashboard'" class="icon-close" @click.prevent.stop="closeSelectedTag(tag)">
            <Close />
        </el-icon>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTagsViewStore, type TagView } from '@/store/tagsView'

const tagsViewStore = useTagsViewStore()
const route = useRoute()
const router = useRouter()

const visitedViews = computed(() => tagsViewStore.visitedViews)

function isActive(tag: TagView) {
  return tag.path === route.path
}

function addTags() {
  if (route.name) {
    tagsViewStore.addView(route)
  }
}

function closeSelectedTag(view: TagView) {
  tagsViewStore.delView(view)
  if (isActive(view)) {
    toLastView(tagsViewStore.visitedViews, view)
  }
}

function toLastView(visitedViews: TagView[], view: TagView) {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.path!)
  } else {
    router.push('/')
  }
}

watch(route, () => {
  addTags()
}, { deep: true }) // Added deep true to watch query changes if needed

onMounted(() => {
  addTags()
})
</script>

<style lang="scss" scoped>
@use "@/styles/variables.scss" as *;

.tags-view-container {
  height: $tags-view-height;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, .12), 0 0 3px 0 rgba(0, 0, 0, .04);
  
  .tags-wrapper {
      padding: 0 10px;
      height: 100%;
      display: flex;
      align-items: center;
      gap: 5px;
      overflow-x: auto;
  }

  .tags-view-item {
    display: inline-flex;
    position: relative;
    cursor: pointer;
    height: 26px;
    line-height: 26px;
    border: 1px solid #d8dce5;
    color: #495060;
    background: #fff;
    padding: 0 8px;
    font-size: 12px;
    margin-left: 5px;
    text-decoration: none;
    align-items: center;

    &:first-of-type {
      margin-left: 0;
    }

    &.active {
      background-color: #42b983;
      color: #fff;
      border-color: #42b983;
      
      &::before {
        content: '';
        background: #fff;
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        position: relative;
        margin-right: 5px;
      }
    }
  }
  
  .icon-close {
      width: 16px;
      height: 16px;
      margin-left: 5px;
      border-radius: 50%;
      text-align: center;
      transition: all .3s cubic-bezier(.645, .045, .355, 1);
      
      &:hover {
          background-color: #b4bccc;
          color: #fff;
      }
  }
}
</style>
