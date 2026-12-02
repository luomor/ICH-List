<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { X, MapPin, CalendarDays, Layers3, ArrowUpRight } from 'lucide-vue-next'

const props = defineProps({ item: { type: Object, required: true } })
const emit = defineEmits(['close'])
const isWorld = computed(() => Boolean(props.item.country))
const location = computed(() => props.item.country || props.item.province)
const officialUrl = computed(() => props.item.unesco !== false
  ? `https://ich.unesco.org/en/search?search_api_fulltext=${encodeURIComponent(props.item.english)}`
  : 'https://www.ihchina.cn/')

function handleKey(event) {
  if (event.key === 'Escape') emit('close')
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
      <div class="relative h-[300px] sm:h-[360px]">
        <img :src="item.image" :alt="`${item.title}主题图片`" class="h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/5 to-ink/20"></div>
        <button class="absolute right-5 top-5 flex h-11 w-11 items-center justify-center bg-paper-light text-ink shadow-lg transition-colors hover:bg-cinnabar hover:text-white" aria-label="关闭详情" @click="emit('close')"><X :size="22" /></button>
        <div class="absolute bottom-7 left-6 right-6 text-paper sm:left-9 sm:right-9">
          <div class="mb-3 flex items-center gap-2 text-xs text-paper/80"><MapPin :size="14" />{{ location }}<span class="mx-1 h-3 w-px bg-paper/40"></span>{{ isWorld ? '世界非遗' : '中国非遗' }}</div>
          <h2 class="font-serif text-3xl font-semibold leading-tight sm:text-4xl">{{ item.title }}</h2>
        </div>
      </div>

      <div class="px-6 py-8 sm:px-9 sm:py-10">
        <p class="border-l-2 border-cinnabar pl-5 font-serif text-lg leading-9 text-ink/80">{{ item.excerpt }}</p>
        <dl class="my-8 grid grid-cols-2 gap-y-6 border-y border-ink/15 py-7 sm:grid-cols-3">
          <div>
            <dt class="mb-2 flex items-center gap-1.5 text-xs text-ink/45"><Layers3 :size="13" />遗产类别</dt>
            <dd class="font-serif text-base font-medium">{{ item.category }}</dd>
          </div>
          <div>
            <dt class="mb-2 flex items-center gap-1.5 text-xs text-ink/45"><CalendarDays :size="13" />入选年份</dt>
            <dd class="font-serif text-base font-medium">{{ item.year || item.nationalYear }} 年</dd>
          </div>
          <div class="col-span-2 sm:col-span-1">
            <dt class="mb-2 text-xs text-ink/45">名录级别</dt>
            <dd class="font-serif text-base font-medium">{{ item.unesco !== false ? 'UNESCO 代表作名录' : '国家级非遗名录' }}</dd>
          </div>
        </dl>

        <section>
          <h3 class="mb-4 font-serif text-xl font-semibold">文化脉络</h3>
          <p class="text-[15px] leading-8 text-ink/70">{{ item.description }}</p>
        </section>
        <section class="mt-8 bg-paper p-6">
          <h3 class="mb-3 font-serif text-xl font-semibold">如何活态传承</h3>
          <p class="text-[15px] leading-8 text-ink/70">{{ item.practice }}</p>
        </section>
        <p v-if="item.english" class="mt-8 text-xs leading-6 text-ink/40">{{ item.english }}</p>
        <a :href="officialUrl" target="_blank" rel="noopener noreferrer" class="mt-8 inline-flex items-center gap-2 border-b border-cinnabar pb-1 text-sm font-medium text-cinnabar transition-colors hover:text-cinnabar-dark">
          前往官方资料库查证 <ArrowUpRight :size="16" />
        </a>
        <p class="mt-5 text-xs leading-6 text-ink/40">本页为项目摘要，完整申报文件与最新信息请以官方资料为准。</p>
      </div>
    </article>
  </div>
</template>
