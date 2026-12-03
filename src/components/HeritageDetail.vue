<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { X, MapPin, CalendarDays, Layers3, ArrowUpRight, Hash, Building2, Landmark } from 'lucide-vue-next'

const props = defineProps({ item: { type: Object, required: true } })
const emit = defineEmits(['close'])
const isNational = computed(() => props.item.scope === 'national')
const location = computed(() => props.item.province || props.item.country || props.item.provinceName)
const officialUrl = computed(() => props.item.sourceUrl || (props.item.unesco !== false
  ? `https://ich.unesco.org/en/search?search_api_fulltext=${encodeURIComponent(props.item.english || props.item.title)}`
  : 'https://www.ihchina.cn/'))
const levelLabel = computed(() => isNational.value ? '国家级代表性项目名录' : (props.item.listType || (props.item.unesco === false ? '国家级非遗名录' : 'UNESCO 代表作名录')))

function handleKey(event) {
  if (event.key === 'Escape') emit('close')
}

function imageError(event) {
  event.target.style.display = 'none'
}

onMounted(() => {
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', handleKey)
})
onUnmounted(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKey)
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex justify-end bg-pine-deep/75 backdrop-blur-sm" @mousedown.self="emit('close')">
    <article class="drawer-panel h-full w-full max-w-2xl overflow-y-auto bg-paper-light shadow-2xl" role="dialog" aria-modal="true" :aria-label="`${item.title}项目详情`">
      <div v-if="item.image" class="relative h-[300px] sm:h-[360px]">
        <img :src="item.image" :alt="`${item.title}主题图片`" class="h-full w-full object-cover" @error="imageError" />
        <div class="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/5 to-ink/20"></div>
        <button class="absolute right-5 top-5 flex h-11 w-11 items-center justify-center bg-paper-light text-ink shadow-lg transition-colors hover:bg-cinnabar hover:text-white" aria-label="关闭详情" @click="emit('close')"><X :size="22" /></button>
        <div class="absolute bottom-7 left-6 right-6 text-paper sm:left-9 sm:right-9">
          <div class="mb-3 flex items-center gap-2 text-xs text-paper/80"><MapPin :size="14" />{{ location }}</div>
          <h2 class="font-serif text-3xl font-semibold leading-tight sm:text-4xl">{{ item.title }}</h2>
        </div>
      </div>
      <div v-else class="pine-texture relative px-6 pb-9 pt-16 text-paper sm:px-9">
        <button class="absolute right-5 top-5 flex h-11 w-11 items-center justify-center border border-white/25 text-paper transition-colors hover:bg-cinnabar" aria-label="关闭详情" @click="emit('close')"><X :size="22" /></button>
        <div class="mb-4 flex items-center gap-2 text-xs text-paper/65"><MapPin :size="14" />{{ location }}</div>
        <h2 class="pr-8 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{{ item.title }}</h2>
        <p v-if="item.projectCode" class="mt-4 text-sm text-gold">项目编号 {{ item.projectCode }}</p>
      </div>

      <div class="px-6 py-8 sm:px-9 sm:py-10">
        <p v-if="item.excerpt" class="border-l-2 border-cinnabar pl-5 font-serif text-lg leading-9 text-ink/80">{{ item.excerpt }}</p>
        <dl class="my-8 grid grid-cols-2 gap-y-6 border-y border-ink/15 py-7 sm:grid-cols-3">
          <div>
            <dt class="mb-2 flex items-center gap-1.5 text-xs text-ink/45"><Layers3 :size="13" />{{ isNational ? '项目类别' : '名录类型' }}</dt>
            <dd class="font-serif text-base font-medium leading-7">{{ isNational ? item.category : levelLabel }}</dd>
          </div>
          <div>
            <dt class="mb-2 flex items-center gap-1.5 text-xs text-ink/45"><CalendarDays :size="13" />{{ isNational ? '公布时间' : '列入／入选年份' }}</dt>
            <dd class="font-serif text-base font-medium leading-7">{{ item.batch || (item.year ? `${item.year} 年` : '见官方资料') }}</dd>
          </div>
          <div class="col-span-2 sm:col-span-1">
            <dt class="mb-2 flex items-center gap-1.5 text-xs text-ink/45"><Landmark :size="13" />{{ isNational ? '项目类型' : '所属范围' }}</dt>
            <dd class="font-serif text-base font-medium leading-7">{{ isNational ? item.entryType : location }}</dd>
          </div>
        </dl>

        <section v-if="item.description">
          <h3 class="mb-4 font-serif text-xl font-semibold">项目介绍</h3>
          <p class="whitespace-pre-line text-[15px] leading-8 text-ink/70">{{ item.description }}</p>
        </section>
        <section v-if="item.practice" class="mt-8 bg-paper p-6">
          <h3 class="mb-3 font-serif text-xl font-semibold">如何活态传承</h3>
          <p class="text-[15px] leading-8 text-ink/70">{{ item.practice }}</p>
        </section>

        <section v-if="isNational" class="mt-8 space-y-4 bg-paper p-6">
          <h3 class="font-serif text-xl font-semibold">名录信息</h3>
          <div class="grid gap-4 text-sm leading-7 sm:grid-cols-2">
            <p v-if="item.cityName" class="flex items-start gap-2 sm:col-span-2"><MapPin :size="16" class="mt-1 shrink-0 text-cinnabar" /><span><span class="block text-xs text-ink/45">所属省区市／地级市</span>{{ item.provinceName }} / {{ item.cityName }}</span></p>
            <p class="flex items-start gap-2"><Hash :size="16" class="mt-1 shrink-0 text-cinnabar" /><span><span class="block text-xs text-ink/45">项目序号／编号</span>{{ item.projectSerial }} / {{ item.projectCode }}</span></p>
            <p class="flex items-start gap-2"><Building2 :size="16" class="mt-1 shrink-0 text-cinnabar" /><span><span class="block text-xs text-ink/45">保护单位</span>{{ item.protectUnit || '以官方详情为准' }}</span></p>
          </div>
        </section>

        <p v-if="item.english" class="mt-8 text-xs leading-6 text-ink/40">{{ item.english }}</p>
        <a :href="officialUrl" target="_blank" rel="noopener noreferrer" class="mt-8 inline-flex items-center gap-2 border-b border-cinnabar pb-1 text-sm font-medium text-cinnabar transition-colors hover:text-cinnabar-dark">
          查看官方项目详情 <ArrowUpRight :size="16" />
        </a>
        <p class="mt-5 text-xs leading-6 text-ink/40">数据来源：中国非物质文化遗产网。本站保留官方来源链接，最新信息以官方发布为准。</p>
      </div>
    </article>
  </div>
</template>
