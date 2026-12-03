<script setup>
import { computed } from 'vue'
import { ArrowUpRight, MapPin } from 'lucide-vue-next'

const props = defineProps({
  item: { type: Object, required: true },
  eager: { type: Boolean, default: false },
})
const emit = defineEmits(['open'])
const badge = computed(() => {
  if (props.item.listType?.includes('急需')) return '急需保护名录'
  if (props.item.listType?.includes('优秀')) return '优秀保护实践名册'
  if (props.item.listType) return '代表作名录'
  return props.item.unesco === false ? '国家级名录' : 'UNESCO 名录'
})

function imageError(event) {
  if (!event.target.src.endsWith('/images/heritage-placeholder.svg')) {
    event.target.src = '/images/heritage-placeholder.svg'
  }
}
</script>

<template>
  <article class="group min-w-0" :data-heritage-id="item.id">
    <button class="block w-full text-left" :aria-label="`查看${item.title}详情`" @click="emit('open', item)">
      <div class="relative aspect-[4/3] overflow-hidden bg-paper-dark">
        <img
          :src="item.image || '/images/heritage-placeholder.svg'"
          :alt="`${item.title}主题图片`"
          :loading="eager ? 'eager' : 'lazy'"
          class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          @error="imageError"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"></div>
        <span class="absolute left-4 top-4 max-w-[calc(100%-2rem)] bg-paper-light/95 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-pine">{{ badge }}</span>
        <span class="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center bg-cinnabar text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight :size="18" />
        </span>
      </div>
      <div class="border-b border-ink/15 py-5">
        <div class="mb-2.5 flex items-center gap-2 text-xs text-ink/55">
          <MapPin :size="13" class="shrink-0 text-cinnabar" />
          <span class="truncate">{{ item.country || item.provinceName || item.province }}</span>
          <span class="h-3 w-px shrink-0 bg-ink/20"></span>
          <span class="truncate">{{ item.category }}</span>
        </div>
        <h3 class="line-clamp-2 min-h-[3.5rem] font-serif text-[22px] font-semibold leading-snug text-ink transition-colors group-hover:text-cinnabar-dark">{{ item.title }}</h3>
        <p class="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-ink/60">{{ item.excerpt || '查看官方名录中的项目说明与申报资料。' }}</p>
        <div class="mt-4 flex items-center justify-between gap-3 text-xs text-ink/45">
          <span>{{ item.year ? `${item.year} 年列入／入选` : '查看名录信息' }}</span>
          <span class="shrink-0 font-serif text-base italic text-cinnabar">了解更多</span>
        </div>
      </div>
    </button>
  </article>
</template>
