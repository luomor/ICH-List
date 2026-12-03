<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { Search, X, MapPin, ArrowUpRight, LoaderCircle } from 'lucide-vue-next'

const emit = defineEmits(['close', 'select'])
const query = ref('')
const input = ref(null)
const loading = ref(true)
const allHeritage = ref([])
const scopeLabels = { world: '世界非遗', china: '中国入选 UNESCO', national: '国家级名录' }

const matches = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return allHeritage.value.filter((item) => item.scope === 'china').slice(0, 6)
  return allHeritage.value.filter((item) => [
    item.title, item.english, item.location, item.category, item.provinceName, item.cityName, item.protectUnit, item.excerpt,
  ].join(' ').toLowerCase().includes(keyword))
})
const results = computed(() => matches.value.slice(0, 8))

function handleKey(event) {
  if (event.key === 'Escape') emit('close')
}

function imageError(event) {
  if (!event.target.src.endsWith('/images/heritage-placeholder.svg')) {
    event.target.src = '/images/heritage-placeholder.svg'
  }
}

onMounted(async () => {
  document.body.style.overflow = 'hidden'
  nextTick(() => input.value?.focus())
  window.addEventListener('keydown', handleKey)
  try {
    const index = await import('../data/official/search-index.json')
    allHeritage.value = index.default.map((item) => ({
      ...item,
      location: item.country || item.province,
    }))
  } finally {
    loading.value = false
  }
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
        <input ref="input" v-model="query" class="h-[72px] min-w-0 flex-1 bg-transparent font-serif text-lg text-ink outline-none placeholder:text-ink/35 sm:text-xl" placeholder="搜索项目、国家、省市、类别或保护单位…" aria-label="搜索关键词" />
        <button class="flex h-9 w-9 shrink-0 items-center justify-center text-ink/50 hover:text-cinnabar" aria-label="关闭搜索" @click="emit('close')"><X :size="21" /></button>
      </div>
      <div class="max-h-[calc(84vh-73px)] overflow-y-auto p-5 sm:p-7">
        <div v-if="loading" class="flex items-center justify-center gap-3 py-16 text-sm text-ink/50"><LoaderCircle :size="20" class="animate-spin text-cinnabar" />正在载入名录索引…</div>
        <template v-else>
          <div class="mb-4 flex items-center justify-between">
            <p class="text-xs text-ink/45">{{ query ? `找到 ${matches.length} 条相关记录${matches.length > 8 ? '，显示前 8 条' : ''}` : '不妨从这里开始' }}</p>
            <span v-if="!query" class="text-xs text-ink/35">中国入选 UNESCO 项目</span>
          </div>
          <div v-if="results.length" class="divide-y divide-ink/10">
            <button v-for="item in results" :key="`${item.scope}-${item.id}`" class="group flex w-full items-center gap-4 py-4 text-left" @click="emit('select', item)">
              <img :src="item.image || '/images/heritage-placeholder.svg'" :alt="`${item.title}主题图片`" class="h-16 w-20 shrink-0 object-cover sm:h-[72px] sm:w-24" loading="lazy" @error="imageError" />
              <span class="min-w-0 flex-1">
                <span class="mb-1.5 flex items-center gap-2 text-[11px] text-ink/45"><MapPin :size="12" class="shrink-0 text-cinnabar" /><span class="truncate">{{ item.location }}</span><span>·</span><span class="shrink-0">{{ scopeLabels[item.scope] }}</span></span>
                <span class="block truncate font-serif text-lg font-semibold text-ink group-hover:text-cinnabar">{{ item.title }}</span>
                <span class="mt-1 block truncate text-xs text-ink/45">{{ item.english || `${item.category}${item.batch ? ` · ${item.batch}` : ''}` }}</span>
              </span>
              <ArrowUpRight :size="19" class="shrink-0 text-ink/30 transition-colors group-hover:text-cinnabar" />
            </button>
          </div>
          <div v-else class="py-12 text-center">
            <p class="font-serif text-xl text-ink">暂未找到相关项目</p>
            <p class="mt-2 text-sm text-ink/50">试试更短的关键词，或进入名录按条件筛选。</p>
            <button class="mt-5 border border-cinnabar px-5 py-2 text-sm text-cinnabar" @click="query = ''">清除搜索</button>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>
