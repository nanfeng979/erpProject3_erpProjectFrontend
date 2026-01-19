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
        visitedViews.value.push(Object.assign({}, view, {
            title: view.meta.title || 'no-name'
        }))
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
