<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, Menu, X } from 'lucide-vue-next'

const emit = defineEmits(['open-search'])
const route = useRoute()
const menuOpen = ref(false)
const navItems = [
  { to: '/', label: '首页' },
  { to: '/world', label: '世界非遗' },
  { to: '/china', label: '中国入选 UNESCO' },
  { to: '/national', label: '国家级名录' },
  { to: '/about', label: '关于名录' },
]

watch(() => route.path, () => { menuOpen.value = false })

let nationalPreload
function preload(target) {
  if (target !== '/national' || route.path === target) return
  if (!nationalPreload) {
    nationalPreload = import('../views/NationalView.vue').catch(() => { nationalPreload = null })
  }
}

function handleNavClick(event, item) {
  menuOpen.value = false
  if (route.path === item.to && !Object.keys(route.query).length) {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 h-[72px] border-b border-white/10 bg-pine-deep text-paper">
    <div class="mx-auto flex h-full max-w-site items-center justify-between px-5 sm:px-8 lg:px-12">
      <RouterLink to="/" class="group flex items-center gap-3" aria-label="拾遗首页">
        <span class="seal flex h-10 w-10 items-center justify-center bg-cinnabar font-serif text-[22px] font-bold leading-none text-paper">拾</span>
        <span class="flex flex-col gap-0.5">
          <span class="font-serif text-xl font-semibold tracking-[0.22em]">拾遗</span>
          <span class="text-[9px] tracking-[0.08em] text-paper/55">Living Heritage Archive</span>
        </span>
      </RouterLink>

      <nav class="hidden items-center gap-6 lg:flex xl:gap-8" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          @mouseenter="preload(item.to)"
          @focus="preload(item.to)"
          @pointerdown="preload(item.to)"
          @click="handleNavClick($event, item)"
          class="relative py-2 text-sm text-paper/70 transition-colors hover:text-paper"
          active-class="!text-paper after:absolute after:inset-x-0 after:-bottom-[18px] after:mx-auto after:h-0.5 after:w-5 after:bg-cinnabar"
        >{{ item.label }}</RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <button
          class="flex h-10 items-center gap-2 border border-white/15 px-3 text-sm text-paper/75 transition-colors hover:border-white/35 hover:text-paper"
          aria-label="搜索非遗项目"
          @click="emit('open-search')"
        >
          <Search :size="17" />
          <span class="hidden sm:inline">寻找一项遗产</span>
          <kbd class="ml-4 hidden border border-white/20 px-1.5 py-0.5 font-sans text-[10px] text-paper/45 md:inline">/</kbd>
        </button>
        <button class="flex h-10 w-10 items-center justify-center lg:hidden" :aria-label="menuOpen ? '关闭菜单' : '打开菜单'" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
          <X v-if="menuOpen" :size="22" />
          <Menu v-else :size="22" />
        </button>
      </div>
    </div>

    <Transition name="dialog">
      <nav v-if="menuOpen" class="dialog-panel border-t border-white/10 bg-pine-deep px-6 py-5 shadow-xl lg:hidden" aria-label="移动端导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          @mouseenter="preload(item.to)"
          @focus="preload(item.to)"
          @pointerdown="preload(item.to)"
          @click="handleNavClick($event, item)"
          class="block border-b border-white/10 py-4 font-serif text-lg text-paper/75 last:border-0"
          active-class="!text-paper"
        >{{ item.label }}</RouterLink>
      </nav>
    </Transition>
  </header>
</template>
