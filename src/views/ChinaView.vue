<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, ChevronDown, RotateCcw, SearchX, ArrowDown } from 'lucide-vue-next'
import HeritageCard from '../components/HeritageCard.vue'
import { chinaHeritage, chinaRegions, categories } from '../data/heritage'

const emit = defineEmits(['open-detail'])
const route = useRoute()
const query = ref('')
const selectedRegion = ref('全部地区')
const selectedProvince = ref(route.query.province || '全部省市')
const selectedCategory = ref('all')
const sortMode = ref('default')
const visibleCount = ref(9)

const provinces = [...new Set(chinaHeritage.map((item) => item.province))].sort((a, b) => a.localeCompare(b, 'zh-CN'))

const filteredItems = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const result = chinaHeritage.filter((item) => {
    const matchesKeyword = !keyword || [item.title, item.english, item.province, item.category, item.excerpt].join(' ').toLowerCase().includes(keyword)
    const matchesRegion = selectedRegion.value === '全部地区' || item.region === selectedRegion.value
    const matchesProvince = selectedProvince.value === '全部省市' || item.province === selectedProvince.value
    const matchesCategory = selectedCategory.value === 'all' || item.category === selectedCategory.value
    return matchesKeyword && matchesRegion && matchesProvince && matchesCategory
  })
  if (sortMode.value === 'year-desc') return [...result].sort((a, b) => (b.year || b.nationalYear) - (a.year || a.nationalYear))
  if (sortMode.value === 'year-asc') return [...result].sort((a, b) => (a.year || a.nationalYear) - (b.year || b.nationalYear))
  if (sortMode.value === 'title') return [...result].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  return result
})

const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasFilters = computed(() => query.value || selectedRegion.value !== '全部地区' || selectedProvince.value !== '全部省市' || selectedCategory.value !== 'all')

function setRegion(region) {
  selectedRegion.value = region
  selectedProvince.value = '全部省市'
}

function resetFilters() {
  query.value = ''
  selectedRegion.value = '全部地区'
  selectedProvince.value = '全部省市'
  selectedCategory.value = 'all'
}

watch([query, selectedRegion, selectedProvince, selectedCategory], () => { visibleCount.value = 9 })
watch(() => route.query.province, (province) => {
  if (province && provinces.includes(province)) {
    selectedProvince.value = province
    selectedRegion.value = '全部地区'
  }
})
</script>

<template>
  <div>
    <section class="pine-texture relative overflow-hidden text-paper">
      <span aria-hidden="true" class="pointer-events-none absolute -right-3 -top-20 select-none font-serif text-[300px] font-black leading-none text-paper/[0.035] sm:text-[380px]">承</span>
      <div class="seal absolute right-[20%] top-16 hidden h-20 w-20 items-center justify-center bg-cinnabar text-center font-serif text-xl font-semibold leading-8 text-paper md:flex">文脉<br />中华</div>
      <div class="relative mx-auto flex max-w-site flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between lg:px-12 lg:py-20">
        <div>
          <div class="mb-5 flex items-center gap-3 text-xs text-paper/45"><RouterLink to="/" class="hover:text-paper">首页</RouterLink><span class="h-px w-5 bg-paper/30"></span><span>中国非遗</span></div>
          <h1 class="font-serif text-5xl font-semibold tracking-[0.08em] sm:text-6xl">中国非遗</h1>
          <p class="mt-4 font-serif text-lg italic text-gold/80">Living Traditions Across China</p>
        </div>
        <p class="max-w-md border-l border-gold/40 pl-5 text-sm leading-7 text-paper/60">循着省区市，寻访山河之间的技艺与礼俗。这里精选国家级非物质文化遗产代表性项目，并标注其中入选 UNESCO 名录的项目。</p>
      </div>
    </section>

    <section class="paper-texture min-h-[700px] pb-24">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="relative -mt-1 border-b border-ink/15 bg-paper-light py-7">
          <div class="flex flex-col gap-4 lg:flex-row">
            <label class="relative flex h-12 flex-1 items-center border border-ink/20 bg-white/40 px-4 focus-within:border-cinnabar">
              <Search :size="18" class="mr-3 shrink-0 text-ink/40" />
              <input v-model="query" type="search" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/35" placeholder="搜索项目、省市或关键词" aria-label="搜索中国非遗" />
            </label>
            <div class="grid gap-4 sm:grid-cols-2 lg:flex">
              <label class="relative">
                <span class="sr-only">选择省市</span>
                <select v-model="selectedProvince" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light py-0 pl-4 pr-11 text-sm text-ink outline-none focus:border-cinnabar lg:w-52">
                  <option value="全部省市">全部省区市</option>
                  <option v-for="province in provinces" :key="province" :value="province">{{ province }}</option>
                </select>
                <ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" />
              </label>
              <label class="relative">
                <span class="sr-only">选择遗产类别</span>
                <select v-model="selectedCategory" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light py-0 pl-4 pr-11 text-sm text-ink outline-none focus:border-cinnabar lg:w-48">
                  <option value="all">全部遗产类别</option>
                  <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
                </select>
                <ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" />
              </label>
            </div>
          </div>
          <div class="mt-6 flex flex-wrap items-center gap-2">
            <span class="mr-3 text-xs text-ink/45">按区域浏览</span>
            <button v-for="region in chinaRegions" :key="region" class="px-3.5 py-2 text-xs transition-colors" :class="selectedRegion === region ? 'bg-pine text-paper' : 'border border-ink/15 text-ink/60 hover:border-pine hover:text-pine'" @click="setRegion(region)">{{ region }}</button>
            <button v-if="hasFilters" class="ml-auto inline-flex items-center gap-1.5 px-2 py-2 text-xs text-cinnabar hover:text-cinnabar-dark" @click="resetFilters"><RotateCcw :size="13" />清空筛选</button>
          </div>
        </div>

        <div class="mb-8 mt-10 flex items-end justify-between gap-4">
          <div>
            <p class="text-xs text-ink/45">中国非遗精选名录</p>
            <p class="mt-2 font-serif text-xl font-medium">找到 <span class="mx-1 text-2xl text-cinnabar">{{ filteredItems.length }}</span> 项文化遗产</p>
          </div>
          <label class="relative hidden sm:block">
            <span class="sr-only">项目排序</span>
            <select v-model="sortMode" class="appearance-none border-b border-ink/20 bg-transparent py-2 pl-2 pr-8 text-xs text-ink/55 outline-none focus:border-cinnabar">
              <option value="default">默认排序</option>
              <option value="year-desc">入选年份：由近及远</option>
              <option value="year-asc">入选年份：由远及近</option>
              <option value="title">按项目名称排序</option>
            </select>
            <ChevronDown :size="14" class="pointer-events-none absolute right-1 top-2.5 text-ink/40" />
          </label>
        </div>

        <div v-if="visibleItems.length" class="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <HeritageCard v-for="item in visibleItems" :key="item.id" :item="item" @open="emit('open-detail', { ...item, scope: 'china', location: item.province })" />
        </div>
        <div v-else class="border-y border-ink/15 py-20 text-center">
          <SearchX :size="38" :stroke-width="1.3" class="mx-auto text-cinnabar" />
          <h2 class="mt-5 font-serif text-2xl font-semibold">没有找到符合条件的项目</h2>
          <p class="mt-3 text-sm text-ink/50">可以选择其他省区市，或尝试更短的关键词。</p>
          <button class="mt-6 inline-flex items-center gap-2 bg-pine px-5 py-3 text-sm text-paper" @click="resetFilters"><RotateCcw :size="15" />查看全部项目</button>
        </div>

        <div v-if="visibleCount < filteredItems.length" class="mt-14 text-center">
          <button class="inline-flex h-12 items-center gap-3 border border-pine px-7 text-sm text-pine transition-colors hover:bg-pine hover:text-paper" @click="visibleCount += 6">加载更多项目 <ArrowDown :size="16" /></button>
          <p class="mt-3 text-xs text-ink/40">已显示 {{ visibleItems.length }} / {{ filteredItems.length }} 项</p>
        </div>
      </div>
    </section>
  </div>
</template>
