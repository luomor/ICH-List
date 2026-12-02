<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { Search, X, MapPin, ArrowUpRight } from 'lucide-vue-next'
import { allHeritage } from '../data/heritage'

const emit = defineEmits(['close', 'select'])
const query = ref('')
const input = ref(null)

const results = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const items = keyword
    ? allHeritage.filter((item) => [item.title, item.english, item.location, item.category, item.excerpt].join(' ').toLowerCase().includes(keyword))
    : allHeritage.filter((_, index) => [0, 3, 6, 19, 21, 28].includes(index))
  return items.slice(0, 8)
})

function handleKey(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  nextTick(() => input.value?.focus())
  window.addEventListener('keydown', handleKey)
})
onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKey)
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-start justify-center bg-pine-deep/80 px-4 pb-6 pt-[8vh] backdrop-blur-sm" @mousedown.self="emit('close')">
    <section class="dialog-panel max-h-[84vh] w-full max-w-3xl overflow-hidden bg-paper-light shadow-2xl" role="dialog" aria-modal="true" aria-label="搜索非遗项目">
      <div class="flex items-center gap-3 border-b border-ink/15 px-5 sm:px-7">
        <Search :size="22" class="shrink-0 text-cinnabar" />
        <input ref="input" v-model="query" class="h-[72px] min-w-0 flex-1 bg-transparent font-serif text-lg text-ink outline-none placeholder:text-ink/35 sm:text-xl" placeholder="搜索项目、国家、省市或类别…" aria-label="搜索关键词" />
        <button class="flex h-9 w-9 shrink-0 items-center justify-center text-ink/50 hover:text-cinnabar" aria-label="关闭搜索" @click="emit('close')"><X :size="21" /></button>
      </div>
      <div class="max-h-[calc(84vh-73px)] overflow-y-auto p-5 sm:p-7">
        <div class="mb-4 flex items-center justify-between">
          <p class="text-xs text-ink/45">{{ query ? `找到 ${results.length} 个相关项目` : '不妨从这里开始' }}</p>
          <span v-if="!query" class="text-xs text-ink/35">精选项目</span>
        </div>
        <div v-if="results.length" class="divide-y divide-ink/10">
          <button v-for="item in results" :key="`${item.scope}-${item.id}`" class="group flex w-full items-center gap-4 py-4 text-left" @click="emit('select', item)">
            <img :src="item.image" :alt="`${item.title}主题图片`" class="h-16 w-20 shrink-0 object-cover sm:h-[72px] sm:w-24" />
            <span class="min-w-0 flex-1">
              <span class="mb-1.5 flex items-center gap-2 text-[11px] text-ink/45"><MapPin :size="12" class="text-cinnabar" />{{ item.location }}<span>·</span>{{ item.category }}</span>
              <span class="block truncate font-serif text-lg font-semibold text-ink group-hover:text-cinnabar">{{ item.title }}</span>
              <span class="mt-1 block truncate text-xs text-ink/45">{{ item.english }}</span>
            </span>
            <ArrowUpRight :size="19" class="shrink-0 text-ink/30 transition-colors group-hover:text-cinnabar" />
          </button>
        </div>
        <div v-else class="py-12 text-center">
          <p class="font-serif text-xl text-ink">暂未找到相关项目</p>
          <p class="mt-2 text-sm text-ink/50">试试更短的关键词，或浏览世界与中国名录。</p>
          <button class="mt-5 border border-cinnabar px-5 py-2 text-sm text-cinnabar" @click="query = ''">清除搜索</button>
        </div>
      </div>
    </section>
  </div>
</template>
