<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, ChevronDown, RotateCcw, SearchX, ArrowDown, Globe2, Info } from 'lucide-vue-next'
import HeritageCard from '../components/HeritageCard.vue'
import metadata from '../data/official/metadata.json'
import { useAsyncList } from '../composables/useAsyncList'

const emit = defineEmits(['open-detail'])
const { items: worldHeritage, isLoading, loadError, reload } = useAsyncList(async () => (await import('../data/official/world.json')).default)
const route = useRoute()
const query = ref('')
const selectedCountry = ref('all')
const selectedType = ref('all')
const selectedYear = ref('all')
const sortMode = ref('default')
const visibleCount = ref(9)

const countries = computed(() => [...new Set(worldHeritage.value.flatMap((item) => item.countries))].sort((a, b) => a.localeCompare(b, 'zh-CN')))
const listTypes = computed(() => [...new Set(worldHeritage.value.map((item) => item.listType))])
const years = computed(() => [...new Set(worldHeritage.value.map((item) => item.year).filter(Boolean))].sort((a, b) => b - a))

function resolveCountry(value) {
  if (!value) return 'all'
  if (countries.value.includes(value)) return value
  if (value === '中国') return countries.value.find((name) => name.includes('中华')) || 'all'
  return countries.value.find((name) => name.includes(value)) || 'all'
}
selectedCountry.value = resolveCountry(route.query.country)

const filteredItems = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const result = worldHeritage.value.filter((item) => {
    const matchesKeyword = !keyword || [item.title, item.english, item.country, item.listType, item.excerpt].join(' ').toLowerCase().includes(keyword)
    const matchesCountry = selectedCountry.value === 'all' || item.countries.includes(selectedCountry.value) || item.country.includes(selectedCountry.value)
    const matchesType = selectedType.value === 'all' || item.listType === selectedType.value
    const matchesYear = selectedYear.value === 'all' || item.year === Number(selectedYear.value)
    return matchesKeyword && matchesCountry && matchesType && matchesYear
  })
  if (sortMode.value === 'year-desc') return [...result].sort((a, b) => b.year - a.year)
  if (sortMode.value === 'year-asc') return [...result].sort((a, b) => a.year - b.year)
  if (sortMode.value === 'title') return [...result].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  return result
})

const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasFilters = computed(() => query.value || selectedCountry.value !== 'all' || selectedType.value !== 'all' || selectedYear.value !== 'all')

function resetFilters() {
  query.value = ''
  selectedCountry.value = 'all'
  selectedType.value = 'all'
  selectedYear.value = 'all'
}

watch([query, selectedCountry, selectedType, selectedYear], () => { visibleCount.value = 9 })
watch(countries, () => { selectedCountry.value = resolveCountry(route.query.country) })
watch(() => route.query.country, (country) => { selectedCountry.value = resolveCountry(country) })
</script>

<template>
  <div>
    <section class="pine-texture relative overflow-hidden text-paper">
      <Globe2 :size="330" :stroke-width="0.45" class="absolute -right-12 -top-20 text-paper/[0.055]" />
      <div class="relative mx-auto flex max-w-site flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between lg:px-12 lg:py-20">
        <div>
          <div class="mb-5 flex items-center gap-3 text-xs text-paper/45"><RouterLink to="/" class="hover:text-paper">首页</RouterLink><span class="h-px w-5 bg-paper/30"></span><span>世界非遗</span></div>
          <h1 class="font-serif text-5xl font-semibold tracking-[0.08em] sm:text-6xl">世界非遗</h1>
          <p class="mt-4 font-serif text-lg italic text-gold/80">UNESCO Lists of Intangible Cultural Heritage</p>
        </div>
        <p class="max-w-md border-l border-gold/40 pl-5 text-sm leading-7 text-paper/60">涵盖人类非物质文化遗产代表作名录、急需保护的非物质文化遗产名录和优秀保护实践名册，支持按申报国家查询。</p>
      </div>
    </section>

    <section class="paper-texture min-h-[700px] pb-24">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="relative -mt-1 border-b border-ink/15 bg-paper-light py-7">
          <div class="grid gap-4 lg:grid-cols-[1fr_220px_250px_150px]">
            <label class="relative flex h-12 items-center border border-ink/20 bg-white/40 px-4 focus-within:border-cinnabar">
              <Search :size="18" class="mr-3 shrink-0 text-ink/40" />
              <input v-model="query" type="search" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/35" placeholder="搜索中文或英文项目名称" aria-label="搜索世界非遗" />
            </label>
            <label class="relative"><span class="sr-only">选择国家</span><select v-model="selectedCountry" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部申报国家</option><option v-for="country in countries" :key="country" :value="country">{{ country }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
            <label class="relative"><span class="sr-only">选择名录类型</span><select v-model="selectedType" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部名录、名册类型</option><option v-for="type in listTypes" :key="type" :value="type">{{ type }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
            <label class="relative"><span class="sr-only">选择年份</span><select v-model="selectedYear" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部年份</option><option v-for="year in years" :key="year" :value="year">{{ year }} 年</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
          </div>
          <div class="mt-5 flex items-center justify-between gap-4 text-xs text-ink/45">
            <p>数据来源：中国非物质文化遗产网公开名录接口</p>
            <button v-if="hasFilters" class="inline-flex items-center gap-1.5 text-cinnabar hover:text-cinnabar-dark" @click="resetFilters"><RotateCcw :size="13" />清空筛选</button>
          </div>
        </div>

        <div class="mt-6 flex items-start gap-3 border border-gold/45 bg-gold/10 px-5 py-4 text-xs leading-6 text-ink/60">
          <Info :size="17" class="mt-1 shrink-0 text-cinnabar" />
          <p>官网页面统计为 <strong>{{ metadata.counts.worldOfficial }} 项、涉及 {{ metadata.counts.worldCountriesOfficial }} 个国家</strong>（截至 2025 年 12 月）；公开列表接口返回 {{ metadata.counts.worldApiRecords }} 条，另依据 2026 年官方公告补录中餐项目，当前共 {{ metadata.counts.worldImported }} 条可查询记录。本站如实区分统计数、接口条目与公告补录。</p>
        </div>

        <div class="mb-8 mt-10 flex items-end justify-between gap-4">
          <div><p class="text-xs text-ink/45">UNESCO 名录、名册</p><p class="mt-2 font-serif text-xl font-medium">找到 <span class="mx-1 text-2xl text-cinnabar">{{ isLoading ? '—' : filteredItems.length }}</span> 条记录</p></div>
          <label class="relative hidden sm:block"><span class="sr-only">项目排序</span><select v-model="sortMode" class="appearance-none border-b border-ink/20 bg-transparent py-2 pl-2 pr-8 text-xs text-ink/55 outline-none focus:border-cinnabar"><option value="default">默认排序</option><option value="year-desc">年份：由近及远</option><option value="year-asc">年份：由远及近</option><option value="title">按项目名称排序</option></select><ChevronDown :size="14" class="pointer-events-none absolute right-1 top-2.5 text-ink/40" /></label>
        </div>

        <div v-if="isLoading" data-testid="world-loading" class="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-live="polite">
          <p class="col-span-full text-sm text-ink/50">正在异步加载世界非遗数据…</p>
          <div v-for="index in 6" :key="index" class="animate-pulse"><div class="aspect-[4/3] bg-paper-dark"></div><div class="mt-5 h-5 w-2/3 bg-paper-dark"></div><div class="mt-3 h-3 w-full bg-paper-dark"></div></div>
        </div>
        <div v-else-if="loadError" class="border-y border-ink/15 py-20 text-center" role="alert"><h2 class="font-serif text-2xl">数据加载失败</h2><p class="mt-3 text-sm text-ink/50">页面已打开，可以在网络恢复后重新加载数据。</p><button class="mt-6 bg-pine px-5 py-3 text-sm text-paper" @click="reload">重新加载数据</button></div>
        <div v-else-if="visibleItems.length" class="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <HeritageCard v-for="item in visibleItems" :key="item.id" :item="item" @open="emit('open-detail', { ...item, location: item.country })" />
        </div>
        <div v-else class="border-y border-ink/15 py-20 text-center"><SearchX :size="38" :stroke-width="1.3" class="mx-auto text-cinnabar" /><h2 class="mt-5 font-serif text-2xl font-semibold">没有找到符合条件的项目</h2><p class="mt-3 text-sm text-ink/50">可以减少筛选条件，或尝试其他关键词。</p><button class="mt-6 inline-flex items-center gap-2 bg-pine px-5 py-3 text-sm text-paper" @click="resetFilters"><RotateCcw :size="15" />查看全部记录</button></div>
        <div v-if="visibleCount < filteredItems.length" class="mt-14 text-center"><button class="inline-flex h-12 items-center gap-3 border border-pine px-7 text-sm text-pine transition-colors hover:bg-pine hover:text-paper" @click="visibleCount += 9">加载更多项目 <ArrowDown :size="16" /></button><p class="mt-3 text-xs text-ink/40">已显示 {{ visibleItems.length }} / {{ filteredItems.length }} 条</p></div>
      </div>
    </section>
  </div>
</template>
