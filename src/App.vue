<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import SearchDialog from './components/SearchDialog.vue'
import HeritageDetail from './components/HeritageDetail.vue'

const searchOpen = ref(false)
const selectedItem = ref(null)
const isNavigating = ref(false)
const navigationTarget = ref('')
const navigationError = ref(false)
const router = useRouter()

router.beforeEach((to) => {
  navigationError.value = false
  navigationTarget.value = to.meta.title || '页面'
  isNavigating.value = true
})
router.afterEach(() => { isNavigating.value = false })
router.onError(() => {
  isNavigating.value = false
  navigationError.value = true
})

function openDetail(item) {
  searchOpen.value = false
  selectedItem.value = item
}

function reloadPage() {
  window.location.reload()
}

function handleShortcut(event) {
  const tag = event.target.tagName
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
    event.preventDefault()
    searchOpen.value = true
  }
}

onMounted(() => window.addEventListener('keydown', handleShortcut))
onUnmounted(() => window.removeEventListener('keydown', handleShortcut))
</script>

<template>
  <div class="min-h-screen bg-paper">
    <AppHeader @open-search="searchOpen = true" />
    <Transition name="dialog">
      <div v-if="isNavigating" class="fixed inset-x-0 top-[72px] z-40 border-b border-cinnabar/20 bg-paper-light px-5 py-2.5 text-center text-xs text-ink/65 shadow-sm" role="status" aria-live="polite">
        <span class="mr-2 inline-block h-2 w-2 animate-pulse bg-cinnabar"></span>正在载入{{ navigationTarget }}，请稍候…
      </div>
    </Transition>
    <div v-if="navigationError" class="fixed inset-x-0 top-[72px] z-40 bg-cinnabar px-5 py-3 text-center text-xs text-paper" role="alert">页面加载失败，请检查网络后 <button class="ml-1 border-b border-paper/70 font-medium" @click="reloadPage()">重新加载</button></div>
    <main class="pt-[72px]">
      <RouterView @open-detail="openDetail" />
    </main>
    <AppFooter />

    <Transition name="dialog">
      <SearchDialog v-if="searchOpen" @close="searchOpen = false" @select="openDetail" />
    </Transition>
    <Transition name="drawer">
      <HeritageDetail v-if="selectedItem" :item="selectedItem" @close="selectedItem = null" />
    </Transition>
  </div>
</template>
