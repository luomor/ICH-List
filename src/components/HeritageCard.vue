<script setup>
import { ArrowUpRight, MapPin } from 'lucide-vue-next'

const props = defineProps({
  item: { type: Object, required: true },
  eager: { type: Boolean, default: false },
})
const emit = defineEmits(['open'])
</script>

<template>
  <article class="group min-w-0">
    <button class="block w-full text-left" :aria-label="`查看${item.title}详情`" @click="emit('open', item)">
      <div class="relative aspect-[4/3] overflow-hidden bg-paper-dark">
        <img
          :src="item.image"
          :alt="`${item.title}主题图片`"
          :loading="eager ? 'eager' : 'lazy'"
          class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"></div>
        <span v-if="item.unesco !== false" class="absolute left-4 top-4 bg-paper-light/95 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-pine">UNESCO 名录</span>
        <span v-else class="absolute left-4 top-4 bg-paper-light/95 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-pine">国家级名录</span>
        <span class="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center bg-cinnabar text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight :size="18" />
        </span>
      </div>
      <div class="border-b border-ink/15 py-5">
        <div class="mb-2.5 flex items-center gap-2 text-xs text-ink/55">
          <MapPin :size="13" class="text-cinnabar" />
          <span>{{ item.country || item.province }}</span>
          <span class="h-3 w-px bg-ink/20"></span>
          <span>{{ item.category }}</span>
        </div>
        <h3 class="font-serif text-[22px] font-semibold leading-snug text-ink transition-colors group-hover:text-cinnabar-dark">{{ item.title }}</h3>
        <p class="mt-3 line-clamp-2 text-sm leading-6 text-ink/60">{{ item.excerpt }}</p>
        <div class="mt-4 flex items-center justify-between text-xs text-ink/45">
          <span>{{ item.year ? `${item.year} 年入选 UNESCO` : `${item.nationalYear} 年列入国家级名录` }}</span>
          <span class="font-serif text-base italic text-cinnabar">了解更多</span>
        </div>
      </div>
    </button>
  </article>
</template>
