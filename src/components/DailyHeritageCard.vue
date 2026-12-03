<script setup>
import { ArrowUpRight, ArrowRight } from 'lucide-vue-next'

defineProps({
  item: { type: Object, required: true },
  label: { type: String, required: true },
  scope: { type: String, required: true },
  to: { type: String, required: true },
})
const emit = defineEmits(['open'])

function imageError(event) {
  event.target.src = '/images/heritage-placeholder.svg'
}
</script>

<template>
  <article class="border border-white/15 bg-white/[0.035]" :data-daily-scope="scope">
    <button class="group relative block aspect-[16/9] w-full overflow-hidden text-left" :aria-label="`查看今日${label}：${item.title}`" @click="emit('open', item)">
      <img :src="item.image" :alt="`${item.title}主题图片`" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" @error="imageError" />
      <div class="absolute inset-0 bg-gradient-to-t from-pine-deep/80 via-transparent to-pine-deep/5"></div>
      <span class="absolute left-5 top-5 bg-paper px-3 py-2 text-xs font-medium text-pine">今日 · {{ label }}</span>
      <span class="absolute bottom-5 left-5 text-xs text-paper/75">{{ item.year }} 年列入／入选</span>
    </button>
    <div class="p-6 sm:p-7">
      <h3 class="min-h-[4.5rem] font-serif text-2xl font-semibold leading-[1.55] text-paper">{{ item.title }}</h3>
      <p class="mt-4 line-clamp-3 min-h-[5.25rem] text-sm leading-7 text-paper/60">{{ item.excerpt }}</p>
      <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
        <button class="inline-flex items-center gap-2 text-sm text-paper transition-colors hover:text-gold" @click="emit('open', item)">了解今日{{ label }} <ArrowUpRight :size="16" /></button>
        <RouterLink :to="to" class="inline-flex items-center gap-2 text-xs text-gold/80 transition-colors hover:text-gold">{{ scope === 'china' ? '中国 46 项' : '世界名录' }} <ArrowRight :size="14" /></RouterLink>
      </div>
    </div>
  </article>
</template>
