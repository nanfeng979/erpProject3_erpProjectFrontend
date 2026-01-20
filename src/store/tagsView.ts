import { defineStore } from 'pinia'
import { ref } from 'vue'
import { type RouteLocationNormalized } from 'vue-router'

export interface TagView extends Partial<RouteLocationNormalized> {
  title?: string
}

export const useTagsViewStore = defineStore('tagsView', () => {
  const visitedViews = ref<TagView[]>([])
  const cachedViews = ref<string[]>([])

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
