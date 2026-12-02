<script setup>
import { ArrowUpRight } from 'lucide-vue-next'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="bg-pine-deep text-paper">
    <div class="mx-auto max-w-site px-5 pb-8 pt-16 sm:px-8 lg:px-12 lg:pt-20">
      <div class="grid gap-12 border-b border-white/15 pb-14 md:grid-cols-2 lg:grid-cols-[1.5fr_.8fr_.8fr_1fr]">
        <div>
          <RouterLink to="/" class="inline-flex items-center gap-3">
            <span class="seal flex h-11 w-11 items-center justify-center bg-cinnabar font-serif text-2xl font-bold">拾</span>
            <span class="font-serif text-2xl font-semibold tracking-[0.22em]">拾遗</span>
          </RouterLink>
          <p class="mt-5 max-w-sm text-sm leading-7 text-paper/55">记录仍在生活中生长的文化，理解不同人群世代相传的知识、技艺与情感。</p>
        </div>
        <div>
          <h2 class="mb-5 font-serif text-base font-medium">探索名录</h2>
          <div class="flex flex-col items-start gap-3 text-sm text-paper/55">
            <RouterLink class="transition-colors hover:text-paper" to="/world">世界非遗</RouterLink>
            <RouterLink class="transition-colors hover:text-paper" to="/china">中国入选 UNESCO</RouterLink>
            <RouterLink class="transition-colors hover:text-paper" to="/national">国家级代表性项目名录</RouterLink>
            <RouterLink class="transition-colors hover:text-paper" to="/about">什么是非遗</RouterLink>
          </div>
        </div>
        <div>
          <h2 class="mb-5 font-serif text-base font-medium">官方资料</h2>
          <div class="flex flex-col items-start gap-3 text-sm text-paper/55">
            <a class="inline-flex items-center gap-1 transition-colors hover:text-paper" href="https://ich.unesco.org/" target="_blank" rel="noopener noreferrer">UNESCO 非遗名录 <ArrowUpRight :size="13" /></a>
            <a class="inline-flex items-center gap-1 transition-colors hover:text-paper" href="https://www.ihchina.cn/" target="_blank" rel="noopener noreferrer">中国非物质文化遗产网 <ArrowUpRight :size="13" /></a>
          </div>
        </div>
        <div>
          <h2 class="mb-5 font-serif text-base font-medium">让传承继续</h2>
          <p class="text-sm leading-7 text-paper/55">尊重传承人和实践社区，是理解、记录与分享非遗的前提。</p>
        </div>
      </div>
      <div class="flex flex-col gap-3 pt-7 text-xs leading-6 text-paper/40 md:flex-row md:items-center md:justify-between">
        <p>© {{ year }} 拾遗 · 人类非物质文化遗产</p>
        <p class="max-w-2xl md:text-right">数据来源：中国非物质文化遗产网公开页面及接口。官网统计与接口实际条目数分别标注，最新信息以官方发布为准。</p>
      </div>
    </div>
  </footer>
</template>
