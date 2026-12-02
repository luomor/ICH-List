<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import SearchDialog from './components/SearchDialog.vue'
import HeritageDetail from './components/HeritageDetail.vue'

const searchOpen = ref(false)
const selectedItem = ref(null)

function openDetail(item) {
  searchOpen.value = false
  selectedItem.value = item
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
