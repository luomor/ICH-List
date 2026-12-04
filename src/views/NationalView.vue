<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, ChevronDown, RotateCcw, SearchX, ArrowDown, ArrowUpRight, Info } from 'lucide-vue-next'
import metadata from '../data/official/metadata.json'
import { useAsyncList } from '../composables/useAsyncList'

const emit = defineEmits(['open-detail'])
const route = useRoute()
const { items: nationalHeritage, isLoading, loadError, reload } = useAsyncList(async () => (await import('../data/official/national.json')).default)
const query = ref('')
const selectedRegion = ref('全部区域')
const selectedProvince = ref(route.query.province || '全部省区市')
const selectedCity = ref(route.query.city || '全部地级市')
const selectedCategory = ref('all')
const selectedBatch = ref('all')
const sortMode = ref('default')
const visibleCount = ref(20)
const regions = ['全部区域', '华北', '东北', '华东', '华中', '华南', '西南', '西北', '其他']
const provinceOrder = ['北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '重庆市', '四川省', '贵州省', '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区', '新疆生产建设兵团', '香港', '澳门', '中直单位及其他']
const provinces = computed(() => {
  const available = new Set(nationalHeritage.value.map((item) => item.provinceName))
  return provinceOrder.filter((name) => available.has(name))
})
const categories = computed(() => [...new Set(nationalHeritage.value.map((item) => item.category))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-CN')))
const batches = computed(() => [...new Set(nationalHeritage.value.map((item) => item.batch))].filter(Boolean).sort())
const cities = computed(() => {
  if (selectedProvince.value === '全部省区市') return []
  return [...new Set(nationalHeritage.value.filter((item) => item.provinceName === selectedProvince.value).map((item) => item.cityName))]
    .filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-CN'))
})

const filteredItems = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  const result = nationalHeritage.value.filter((item) => {
    const matchesKeyword = !keyword || [item.title, item.projectCode, item.projectSerial, item.province, item.cityName, item.protectUnit, item.category].join(' ').toLowerCase().includes(keyword)
    return matchesKeyword
      && (selectedRegion.value === '全部区域' || item.region === selectedRegion.value)
      && (selectedProvince.value === '全部省区市' || item.provinceName === selectedProvince.value)
      && (selectedCity.value === '全部地级市' || item.cityName === selectedCity.value)
      && (selectedCategory.value === 'all' || item.category === selectedCategory.value)
      && (selectedBatch.value === 'all' || item.batch === selectedBatch.value)
  })
  if (sortMode.value === 'year-desc') return [...result].sort((a, b) => b.year - a.year)
  if (sortMode.value === 'year-asc') return [...result].sort((a, b) => a.year - b.year)
  if (sortMode.value === 'title') return [...result].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'))
  return result
})
const visibleItems = computed(() => filteredItems.value.slice(0, visibleCount.value))
const hasFilters = computed(() => query.value || selectedRegion.value !== '全部区域' || selectedProvince.value !== '全部省区市' || selectedCity.value !== '全部地级市' || selectedCategory.value !== 'all' || selectedBatch.value !== 'all')

function setRegion(region) {
  selectedRegion.value = region
  selectedProvince.value = '全部省区市'
}
function resetFilters() {
  query.value = ''
  selectedRegion.value = '全部区域'
  selectedProvince.value = '全部省区市'
  selectedCity.value = '全部地级市'
  selectedCategory.value = 'all'
  selectedBatch.value = 'all'
}
watch([query, selectedRegion, selectedProvince, selectedCity, selectedCategory, selectedBatch], () => { visibleCount.value = 20 })
watch(selectedProvince, () => { selectedCity.value = '全部地级市' })
watch(() => [route.query.province, route.query.city], ([province, city]) => {
  if (province && provinces.value.includes(province)) {
    selectedProvince.value = province
    selectedRegion.value = '全部区域'
    selectedCity.value = city && cities.value.includes(city) ? city : '全部地级市'
  } else if (!province) {
    selectedProvince.value = '全部省区市'
    selectedCity.value = '全部地级市'
    selectedRegion.value = '全部区域'
  }
})
</script>

<template>
  <div>
    <section class="pine-texture relative overflow-hidden text-paper">
      <span aria-hidden="true" class="pointer-events-none absolute -right-3 -top-24 select-none font-serif text-[340px] font-black leading-none text-paper/[0.035]">录</span>
      <div class="relative mx-auto max-w-site px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div class="mb-5 flex items-center gap-3 text-xs text-paper/45"><RouterLink to="/" class="hover:text-paper">首页</RouterLink><span class="h-px w-5 bg-paper/30"></span><span>国家级名录</span></div>
        <h1 class="max-w-4xl font-serif text-4xl font-semibold leading-tight tracking-[0.04em] sm:text-5xl">国家级非物质文化遗产<br />代表性项目名录</h1>
        <p class="mt-5 max-w-2xl text-sm leading-7 text-paper/60">按省区市、地级市、项目类别、公布批次和关键词查询。数据保留项目序号、编号、申报地区或单位及保护单位。</p>
        <div class="mt-9 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-7">
          <div><p class="font-serif text-3xl">{{ metadata.counts.nationalProjects }}</p><p class="mt-1 text-xs text-paper/45">代表性项目</p></div>
          <div><p class="font-serif text-3xl">{{ metadata.counts.nationalRecords }}</p><p class="mt-1 text-xs text-paper/45">项目子项记录</p></div>
          <div><p class="font-serif text-3xl">{{ categories.length }}</p><p class="mt-1 text-xs text-paper/45">项目类别</p></div>
          <div><p class="font-serif text-3xl">{{ batches.length }}</p><p class="mt-1 text-xs text-paper/45">公布批次</p></div>
        </div>
      </div>
    </section>

    <section class="paper-texture min-h-[800px] pb-24">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="border-b border-ink/15 bg-paper-light py-7">
          <div class="grid gap-4 lg:grid-cols-[1fr_180px_190px_210px_170px]">
            <label class="relative flex h-12 items-center border border-ink/20 bg-white/40 px-4 focus-within:border-cinnabar"><Search :size="18" class="mr-3 shrink-0 text-ink/40" /><input v-model="query" type="search" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink/35" placeholder="项目名称、编号、申报地区或保护单位" aria-label="搜索国家级非遗" /></label>
            <label class="relative"><span class="sr-only">选择省市</span><select v-model="selectedProvince" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="全部省区市">全部省区市</option><option v-for="province in provinces" :key="province" :value="province">{{ province }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
            <label class="relative"><span class="sr-only">选择地级市</span><select v-model="selectedCity" :disabled="selectedProvince === '全部省区市'" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar disabled:cursor-not-allowed disabled:opacity-45"><option value="全部地级市">{{ selectedProvince === '全部省区市' ? '请先选择省区市' : '全部地级市' }}</option><option v-for="city in cities" :key="city" :value="city">{{ city }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
            <label class="relative"><span class="sr-only">选择项目类别</span><select v-model="selectedCategory" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部项目类别</option><option v-for="category in categories" :key="category" :value="category">{{ category }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
            <label class="relative"><span class="sr-only">选择公布批次</span><select v-model="selectedBatch" class="h-12 w-full appearance-none border border-ink/20 bg-paper-light pl-4 pr-10 text-sm outline-none focus:border-cinnabar"><option value="all">全部公布批次</option><option v-for="batch in batches" :key="batch" :value="batch">{{ batch }}</option></select><ChevronDown :size="16" class="pointer-events-none absolute right-4 top-4 text-ink/45" /></label>
          </div>
          <div class="mt-6 flex flex-wrap items-center gap-2"><span class="mr-2 text-xs text-ink/45">按区域浏览</span><button v-for="region in regions" :key="region" class="px-3.5 py-2 text-xs transition-colors" :class="selectedRegion === region ? 'bg-pine text-paper' : 'border border-ink/15 text-ink/60 hover:border-pine'" @click="setRegion(region)">{{ region }}</button><button v-if="hasFilters" class="ml-auto inline-flex items-center gap-1.5 px-2 py-2 text-xs text-cinnabar" @click="resetFilters"><RotateCcw :size="13" />清空筛选</button></div>
        </div>

        <div class="mt-6 flex items-start gap-3 border border-gold/45 bg-gold/10 px-5 py-4 text-xs leading-6 text-ink/60"><Info :size="17" class="mt-1 shrink-0 text-cinnabar" /><p>“{{ metadata.counts.nationalProjects }} 个代表性项目”按项目序号统计；“{{ metadata.counts.nationalRecords }} 条项目子项”包含不同申报地区或单位的新增、扩展记录。因此省市筛选结果以项目子项为计数单位。</p></div>

        <div class="mb-7 mt-10 flex items-end justify-between gap-4"><div><p class="text-xs text-ink/45">国家级项目子项</p><p class="mt-2 font-serif text-xl font-medium">找到 <span class="mx-1 text-2xl text-cinnabar">{{ isLoading ? '—' : filteredItems.length }}</span> 条记录</p></div><label class="relative hidden sm:block"><span class="sr-only">记录排序</span><select v-model="sortMode" class="appearance-none border-b border-ink/20 bg-transparent py-2 pl-2 pr-8 text-xs text-ink/55 outline-none"><option value="default">按项目序号排序</option><option value="year-desc">公布年份：由近及远</option><option value="year-asc">公布年份：由远及近</option><option value="title">按项目名称排序</option></select><ChevronDown :size="14" class="pointer-events-none absolute right-1 top-2.5 text-ink/40" /></label></div>

        <div v-if="isLoading" data-testid="national-loading" class="border-t border-ink/20" role="status" aria-live="polite">
          <p class="py-5 text-sm text-ink/50">正在异步加载国家级名录数据，筛选条件将在数据就绪后生效…</p>
          <div v-for="index in 8" :key="index" class="grid animate-pulse grid-cols-[90px_1fr] gap-5 border-t border-ink/10 py-5"><div class="h-4 bg-paper-dark"></div><div><div class="h-5 w-1/2 bg-paper-dark"></div><div class="mt-2 h-3 w-1/3 bg-paper-dark"></div></div></div>
        </div>
        <div v-else-if="loadError" class="border-y border-ink/15 py-20 text-center" role="alert"><h2 class="font-serif text-2xl">数据加载失败</h2><p class="mt-3 text-sm text-ink/50">页面和筛选条件已加载，可以在网络恢复后重试。</p><button class="mt-6 bg-pine px-5 py-3 text-sm text-paper" @click="reload">重新加载数据</button></div>
        <div v-else-if="visibleItems.length" class="border-t border-ink/20">
          <div class="hidden grid-cols-[100px_minmax(220px,1.2fr)_150px_170px_minmax(170px,1fr)_24px] gap-4 border-b border-ink/15 py-4 text-xs text-ink/45 lg:grid"><span>项目编号</span><span>项目名称／申报地区</span><span>类别</span><span>公布时间／类型</span><span>保护单位</span><span></span></div>
          <button v-for="item in visibleItems" :key="item.id" data-testid="national-row" :data-city="item.cityName" class="group grid w-full gap-3 border-b border-ink/15 py-5 text-left transition-colors hover:bg-paper-light lg:grid-cols-[100px_minmax(220px,1.2fr)_150px_170px_minmax(170px,1fr)_24px] lg:items-center lg:gap-4 lg:px-0" @click="emit('open-detail', item)">
            <div class="flex items-center justify-between lg:block"><span class="font-serif text-sm text-cinnabar">{{ item.projectCode }}</span><span class="text-xs text-ink/40 lg:mt-1 lg:block">序号 {{ item.projectSerial }}</span></div>
            <div><h2 class="font-serif text-lg font-semibold leading-7 text-ink group-hover:text-cinnabar">{{ item.title }}</h2><p class="mt-1 text-xs leading-5 text-ink/45">{{ item.province }}</p></div>
            <p class="text-xs leading-5 text-ink/65">{{ item.category }}</p>
            <div class="text-xs leading-5 text-ink/55"><p>{{ item.batch }}</p><p class="text-ink/40">{{ item.entryType }}</p></div>
            <p class="line-clamp-2 text-xs leading-5 text-ink/55">{{ item.protectUnit || '以官方详情为准' }}</p>
            <ArrowUpRight :size="17" class="hidden text-ink/30 group-hover:text-cinnabar lg:block" />
          </button>
        </div>
        <div v-else class="border-y border-ink/15 py-20 text-center"><SearchX :size="38" class="mx-auto text-cinnabar" /><h2 class="mt-5 font-serif text-2xl">没有找到符合条件的记录</h2><p class="mt-3 text-sm text-ink/50">可以减少筛选条件，或尝试其他关键词。</p><button class="mt-6 bg-pine px-5 py-3 text-sm text-paper" @click="resetFilters">查看全部记录</button></div>
        <div v-if="visibleCount < filteredItems.length" class="mt-12 text-center"><button class="inline-flex h-12 items-center gap-3 border border-pine px-7 text-sm text-pine hover:bg-pine hover:text-paper" @click="visibleCount += 20">加载更多记录 <ArrowDown :size="16" /></button><p class="mt-3 text-xs text-ink/40">已显示 {{ visibleItems.length }} / {{ filteredItems.length }} 条</p></div>
      </div>
    </section>
  </div>
</template>
