<script setup>
import { computed, ref, watch } from 'vue'
import { Search, ChevronDown, RotateCcw, SearchX, ArrowDown, ArrowRight, Info } from 'lucide-vue-next'
import HeritageCard from '../components/HeritageCard.vue'
import metadata from '../data/official/metadata.json'
import { useAsyncList } from '../composables/useAsyncList'

const emit = defineEmits(['open-detail'])
const { items: chinaHeritage, isLoading, loadError, reload } = useAsyncList(async () => (await import('../data/official/china-unesco.json')).default)
const query = ref('')
const selectedType = ref('all')
const selectedYear = ref('all')
const sortMode = ref('default')
const visibleCount = ref(9)
const listTypes = computed(() => [...new Set(chinaHeritage.value.map((item) => item.listType))])
const years = computed(() => [...new Set(chinaHeritage.value.map((item) => item.year).filter(Boolean))].sort((a, b) => b - a))

const filteredItems = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const result = chinaHeritage.value.filter((item) => {
    const matchesKeyword = !keyword || [item.title, item.english, item.listType, item.excerpt].join(' ').toLowerCase().includes(keyword)
    return matchesKeyword && (selectedType.value === 'all' || item.listType === selectedType.value) && (selectedYear.value === 'all' || item.year === Number(selectedYear.value))
  })
  if (sortMode.value === 'year-desc') return [...result].sort((a, b) => b.year - a.year)
  if (sortMode.value === 'year-asc') return [...result].sort((a, b) => a.year - b.year)
  if (sortMode.value === 'title') return [...result].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  return result
})
const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasFilters = computed(() => query.value || selectedType.value !== 'all' || selectedYear.value !== 'all')

function resetFilters() {
  query.value = ''
  selectedType.value = 'all'
  selectedYear.value = 'all'
}
watch([query, selectedType, selectedYear], () => { visibleCount.value = 9 })
</script>

<template>
  <div>
    <section class="pine-texture relative overflow-hidden text-paper">
      <span aria-hidden="true" class="pointer-events-none absolute -right-3 -top-20 select-none font-serif text-[300px] font-black leading-none text-paper/[0.035] sm:text-[380px]">承</span>
      <div class="relative mx-auto flex max-w-site flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between lg:px-12 lg:py-20">
        <div>
          <div class="mb-5 flex items-center gap-3 text-xs text-paper/45"><RouterLink to="/" class="hover:text-paper">首页</RouterLink><span class="h-px w-5 bg-paper/30"></span><span>中国入选 UNESCO</span></div>
          <h1 class="font-serif text-4xl font-semibold leading-tight tracking-[0.05em] sm:text-5xl">中国列入 UNESCO<br class="sm:hidden" /> 名录、名册项目</h1>
          <p class="mt-4 font-serif text-lg italic text-gold/80">China’s Elements on the UNESCO Lists</p>
        </div>
        <div class="max-w-md border-l border-gold/40 pl-5"><p class="font-serif text-5xl text-paper">{{ metadata.counts.chinaUnesco }} <span class="text-base text-paper/45">项</span></p><p class="mt-3 text-sm leading-7 text-paper/60">逐项展示公开接口返回的中国项目，保留原始列入／入选年份及名录类型。</p></div>
      </div>
    </section>

    <section class="paper-texture min-h-[700px] pb-24">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="grid border-b border-ink/15 bg-paper-light sm:grid-cols-3">
          <div v-for="type in listTypes" :key="type" class="border-b border-ink/10 px-6 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0"><p class="font-serif text-3xl text-cinnabar">{{ chinaHeritage.filter((item) => item.listType === type).length }}</p><p class="mt-2 text-xs leading-5 text-ink/55">{{ type }}</p></div>
        </div>

        <div class="mt-8 grid gap-4 lg:grid-cols-[1fr_320px_170px]">
          <label class="relative flex h-12 items-center border border-ink/20 bg-paper-light px-4 focus-within:border-cinnabar"><Search :size="18" class="mr-3 shrink-0 text-ink/40" /><input v-model="query" type="search" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/35" placeholder="搜索中国入选项目" aria-label="搜索中国 UNESCO 项目" /></label>
          <label class="relative"><span class="sr-only">选择名录类型</span><select v-model="selectedType" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部名录、名册类型</option><option v-for="type in listTypes" :key="type" :value="type">{{ type }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
          <label class="relative"><span class="sr-only">选择年份</span><select v-model="selectedYear" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部年份</option><option v-for="year in years" :key="year" :value="year">{{ year }} 年</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
        </div>
        <div class="mt-5 flex items-center justify-between gap-4 text-xs text-ink/45"><p>{{ metadata.sourceSnapshot }} · 数据同步于 {{ new Date(metadata.syncedAt).toLocaleDateString('zh-CN') }}</p><button v-if="hasFilters" class="inline-flex items-center gap-1.5 text-cinnabar" @click="resetFilters"><RotateCcw :size="13" />清空筛选</button></div>

        <div class="mt-6 flex items-start gap-3 border border-gold/45 bg-gold/10 px-5 py-4 text-xs leading-6 text-ink/60"><Info :size="17" class="mt-1 shrink-0 text-cinnabar" /><p>公开名录接口返回 {{ metadata.counts.chinaApiRecords }} 项；另依据 2026 年 12 月 1 日官方公告补录“中餐——中国人关于食物烹饪及享用的知识和实践”，共 {{ chinaHeritage.length }} 项。待名录接口收录后会自动去重，每项均可打开官方来源核对。</p></div>

        <div class="mb-8 mt-10 flex items-end justify-between gap-4"><div><p class="text-xs text-ink/45">中国入选项目</p><p class="mt-2 font-serif text-xl font-medium">找到 <span class="mx-1 text-2xl text-cinnabar">{{ isLoading ? '—' : filteredItems.length }}</span> 项</p></div><label class="relative hidden sm:block"><span class="sr-only">项目排序</span><select v-model="sortMode" class="appearance-none border-b border-ink/20 bg-transparent py-2 pl-2 pr-8 text-xs text-ink/55 outline-none"><option value="default">默认排序</option><option value="year-desc">年份：由近及远</option><option value="year-asc">年份：由远及近</option><option value="title">按项目名称排序</option></select><ChevronDown :size="14" class="pointer-events-none absolute right-1 top-2.5 text-ink/40" /></label></div>

        <div v-if="isLoading" data-testid="china-loading" class="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-live="polite"><p class="col-span-full text-sm text-ink/50">正在异步加载中国 UNESCO 项目…</p><div v-for="index in 6" :key="index" class="animate-pulse"><div class="aspect-[4/3] bg-paper-dark"></div><div class="mt-5 h-5 w-2/3 bg-paper-dark"></div><div class="mt-3 h-3 w-full bg-paper-dark"></div></div></div>
        <div v-else-if="loadError" class="border-y border-ink/15 py-20 text-center" role="alert"><h2 class="font-serif text-2xl">数据加载失败</h2><p class="mt-3 text-sm text-ink/50">页面已打开，可以在网络恢复后重新加载数据。</p><button class="mt-6 bg-pine px-5 py-3 text-sm text-paper" @click="reload">重新加载数据</button></div>
        <div v-else-if="visibleItems.length" class="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"><HeritageCard v-for="item in visibleItems" :key="item.id" :item="item" @open="emit('open-detail', { ...item, location: item.country })" /></div>
        <div v-else class="border-y border-ink/15 py-20 text-center"><SearchX :size="38" class="mx-auto text-cinnabar" /><h2 class="mt-5 font-serif text-2xl">没有找到符合条件的项目</h2><button class="mt-6 bg-pine px-5 py-3 text-sm text-paper" @click="resetFilters">查看全部项目</button></div>
        <div v-if="visibleCount < filteredItems.length" class="mt-14 text-center"><button class="inline-flex h-12 items-center gap-3 border border-pine px-7 text-sm text-pine hover:bg-pine hover:text-paper" @click="visibleCount += 9">加载更多项目 <ArrowDown :size="16" /></button></div>

        <RouterLink to="/national" class="group mt-20 flex flex-col gap-5 bg-pine p-7 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-9"><div><p class="text-xs text-gold">需要按省市查询？</p><h2 class="mt-2 font-serif text-2xl font-semibold">进入国家级非物质文化遗产代表性项目名录</h2><p class="mt-3 text-sm text-paper/55">{{ metadata.counts.nationalProjects }} 个代表性项目 · {{ metadata.counts.nationalRecords }} 条项目子项记录</p></div><span class="inline-flex shrink-0 items-center gap-3 text-sm">按省区市查询 <ArrowRight :size="18" class="transition-transform group-hover:translate-x-1" /></span></RouterLink>
      </div>
    </section>
  </div>
</template>
