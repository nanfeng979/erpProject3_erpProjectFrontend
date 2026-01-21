
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { type RouteLocationNormalized } from 'vue-router'
import { useUserStore } from './user'

export interface TagView extends Partial<RouteLocationNormalized> {
  title?: string
}

function getStorageKey(username: string | undefined | null) {
  return username ? `erp-tagsView-${username}` : 'erp-tagsView-guest'
}

export const useTagsViewStore = defineStore('tagsView', () => {
  const userStore = useUserStore()
  const username = userStore.userInfo?.username
  const visitedViews = ref<TagView[]>([])
  const cachedViews = ref<string[]>([])

  // 初始化时读取本地存储
  function loadFromStorage() {
    const key = getStorageKey(username)
    const raw = localStorage.getItem(key)
    let arr: TagView[] = []
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          arr = parsed
        }
      } catch {}
    }
    // 检查首页是否存在，不存在则补充
    const hasHome = arr.some(v => v.path === '/')
    if (!hasHome) {
      arr.unshift({ path: '/', title: '首页', name: 'Home' })
    }
    visitedViews.value = arr
  }

  // 保存到本地存储
  function saveToStorage() {
    const key = getStorageKey(username)
    localStorage.setItem(key, JSON.stringify(visitedViews.value))
  }

  // 监听用户切换，切换时自动加载对应标签
  watch(() => userStore.userInfo?.username, () => {
    loadFromStorage()
  }, { immediate: true })

  // 监听标签变化，自动保存
  watch(visitedViews, () => {
    saveToStorage()
  }, { deep: true })

  function addView(view: RouteLocationNormalized) {
    if (visitedViews.value.some(v => v.path === view.path)) return
    if (view.meta?.title) {
      // 首页tag始终排在最前面
      if (view.path === '/') {
        visitedViews.value.unshift(Object.assign({}, view, {
          title: String(view.meta.title || '首页')
        }))
      } else {
        // 非首页tag插入到首页后面
        const homeIndex = visitedViews.value.findIndex(v => v.path === '/')
        if (homeIndex === 0) {
          visitedViews.value.splice(1, 0, Object.assign({}, view, {
            title: String(view.meta.title || 'no-name')
          }))
        } else {
          visitedViews.value.push(Object.assign({}, view, {
            title: String(view.meta.title || 'no-name')
          }))
        }
      }
    }
    if (view.name && !cachedViews.value.includes(view.name as string)) {
      if (!view.meta?.noCache) {
        cachedViews.value.push(view.name as string)
      }
    }
  }

  function delView(view: TagView) {
    const i = visitedViews.value.findIndex(v => v.path === view.path)
    if (i > -1) {
      visitedViews.value.splice(i, 1)
    }
    const index = cachedViews.value.indexOf(view.name as string)
    if (index > -1) {
      cachedViews.value.splice(index, 1)
    }
  }

  return { visitedViews, cachedViews, addView, delView }
})
