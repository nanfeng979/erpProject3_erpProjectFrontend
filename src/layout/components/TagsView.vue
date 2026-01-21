
<template>
  <div class="tags-view-container">
    <div class="tags-wrapper">
      <router-link
        v-for="(tag, idx) in visitedViews"
        :key="tag.path"
        :to="{ path: tag.path, query: tag.query }"
        class="tags-view-item"
        :class="{ 'active': isActive(tag), 'is-preview': tag.isPreview }"
        @contextmenu.prevent="openContextMenu($event, tag, idx)"
      >
        {{ tag.title }}
        <el-icon v-if="tag.path !== '/'" class="icon-close" @click.prevent.stop="closeSelectedTag(tag)">
          <Close />
        </el-icon>
      </router-link>
      <TagsViewContextMenu
        :visible="contextMenu.visible"
        :x="contextMenu.x"
        :y="contextMenu.y"
        :tag="contextMenu.tag"
        @close-others="handleCloseOthers"
        @close-right="handleCloseRight"
        @close="closeContextMenu"
      />
    </div>
  </div>
</template>


<script setup lang="ts">
import { computed, watch, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTagsViewStore, type TagView } from '@/store/tagsView'
import TagsViewContextMenu from '@/components/TagsViewContextMenu.vue'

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
    toLastView(tagsViewStore.visitedViews)
  }
}

function toLastView(visitedViews: TagView[]) {
  // 首页始终在最左边
  const latestView = visitedViews.length > 1 ? visitedViews[visitedViews.length - 1] : visitedViews[0]
  if (latestView) {
    router.push(latestView.path!)
  } else {
    router.push('/')
  }
}

// 右键菜单相关
const contextMenu = reactive({
  visible: false,
  x: 0,
  y: 0,
  tag: null as TagView | null,
  idx: -1
})

function openContextMenu(e: MouseEvent, tag: TagView, idx: number) {
  contextMenu.visible = true
  contextMenu.x = e.clientX
  contextMenu.y = e.clientY
  contextMenu.tag = tag
  contextMenu.idx = idx
}
function closeContextMenu() {
  contextMenu.visible = false
}

function handleCloseOthers(tag: TagView) {
  // 首页始终保留
  tagsViewStore.visitedViews = tagsViewStore.visitedViews.filter(v => v.path === '/' || v.path === tag.path)
  if (tag.path) router.push(tag.path)
}
function handleCloseRight(tag: TagView) {
  const idx = tagsViewStore.visitedViews.findIndex(v => v.path === tag.path)
  if (idx !== -1) {
    // 首页始终保留
    tagsViewStore.visitedViews = tagsViewStore.visitedViews.filter((v, i) => v.path === '/' || i <= idx)
    if (tag.path) router.push(tag.path)
  }
}

watch(route, () => {
  addTags()
}, { deep: true })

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
      gap: 4px;
      overflow-x: auto;
      position: relative;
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
    text-decoration: none;
    align-items: center;
    border-top-left-radius: 6px;
    border-top-right-radius: 6px;

    &:first-of-type {
      margin-left: 0;
    }

    &.active {
      background-color: #42b983;
      color: #fff;
      border-color: #42b983;
    }

    &.is-preview {
      font-style: italic;
    }
  }
  
  .icon-close {
      width: 16px;
      height: 16px;
      margin-left: 4px;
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
