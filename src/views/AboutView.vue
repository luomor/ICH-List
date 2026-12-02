<script setup>
import { ArrowRight, BookOpen, Users, RefreshCw, HeartHandshake, ArrowUpRight } from 'lucide-vue-next'
import { heritageFaqs } from '../data/faqs'
import metadata from '../data/official/metadata.json'

const lists = [
  { title: '人类非物质文化遗产代表作名录', en: 'Representative List', text: '旨在提升公众对非遗及其重要性的认识，展现文化多样性与人类创造力。本站“世界非遗”同时提供代表作名录、急需保护名录和优秀保护实践名册查询。' },
  { title: '急需保护的非物质文化遗产名录', en: 'Urgent Safeguarding List', text: '收录存续面临威胁、需要采取紧急保护措施的项目。列入此名录并不代表艺术价值较低。' },
  { title: '优秀保护实践名册', en: 'Good Safeguarding Practices', text: '分享能够有效体现《保护非物质文化遗产公约》原则的计划、项目与活动。' },
]

const principles = [
  { icon: Users, title: '社区是主体', text: '非遗由创造、维护并传承它的社区和群体定义，传承人与实践者应当处在保护工作的中心。' },
  { icon: RefreshCw, title: '活态地传承', text: '非遗并非一成不变。它在代际传递中不断被重新创造，与环境、历史和身份认同持续互动。' },
  { icon: HeartHandshake, title: '尊重与参与', text: '记录、展示和传播应尊重相关社区的意愿，避免脱离语境，更要保障实践者从中受益。' },
  { icon: BookOpen, title: '保护而非冻结', text: '保护包括记录、研究、传承、教育等多项措施，目标是让文化遗产在当代生活中保持生命力。' },
]
</script>

<template>
  <div>
    <section class="pine-texture text-paper">
      <div class="mx-auto max-w-site px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div class="mb-5 flex items-center gap-3 text-xs text-paper/45"><RouterLink to="/" class="hover:text-paper">首页</RouterLink><span class="h-px w-5 bg-paper/30"></span><span>关于名录</span></div>
        <h1 class="font-serif text-5xl font-semibold tracking-[0.08em] sm:text-6xl">关于名录</h1>
        <p class="mt-4 font-serif text-lg italic text-gold/80">Understanding Intangible Cultural Heritage</p>
      </div>
    </section>

    <section class="paper-texture">
      <div class="mx-auto max-w-site px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div class="grid gap-10 lg:grid-cols-[.65fr_1.35fr] lg:gap-20">
          <div>
            <p class="border-l-2 border-cinnabar pl-4 font-serif text-xl leading-8 text-cinnabar">什么是<br />非物质文化遗产</p>
          </div>
          <div>
            <h2 class="font-serif text-3xl font-medium leading-[1.65] sm:text-4xl">被社区世代相传，<br />并在今天继续创造的文化。</h2>
            <div class="mt-8 space-y-5 text-[15px] leading-8 text-ink/65">
              <p>根据 UNESCO《保护非物质文化遗产公约》，非物质文化遗产指被各社区、群体，有时是个人，视为其文化遗产组成部分的各种实践、表演、表现形式、知识体系和技能，以及相关的工具、实物、手工艺品和文化场所。</p>
              <p>这种遗产世代相传，在各社区和群体适应周围环境以及与自然和历史的互动中，被不断地再创造，为这些社区和群体提供认同感和持续感，从而增强对文化多样性和人类创造力的尊重。</p>
            </div>
          </div>
        </div>

        <div class="mt-20 grid gap-6 border-t border-ink/15 pt-12 md:grid-cols-3">
          <article v-for="(list, index) in lists" :key="list.title" class="bg-paper-light p-7" :class="{ 'md:border-x md:border-ink/10': index === 1 }">
            <span class="font-serif text-sm italic text-cinnabar">{{ list.en }}</span>
            <h3 class="mt-4 font-serif text-xl font-semibold leading-8">{{ list.title }}</h3>
            <p class="mt-4 text-sm leading-7 text-ink/55">{{ list.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="bg-paper-light py-20 lg:py-28">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="grid gap-12 lg:grid-cols-[.65fr_1.35fr] lg:gap-20">
          <div>
            <p class="text-xs text-cinnabar">中国非遗与世界非遗</p>
            <h2 class="mt-4 font-serif text-3xl font-semibold leading-relaxed">两套名录，<br />同一种活态传承</h2>
          </div>
          <div class="space-y-8">
            <div class="border-t border-ink/15 pt-6">
              <h3 class="font-serif text-xl font-semibold">中国非物质文化遗产代表性项目名录</h3>
              <p class="mt-3 text-sm leading-8 text-ink/60">由中国建立国家级、省级、市级、县级名录体系。国家级代表性项目体现中华民族优秀传统文化，具有重大历史、文学、艺术、科学价值。本站“国家级名录”以国家级项目子项为记录范围，按申报地区或单位所在省区市展示。</p>
            </div>
            <div class="border-t border-ink/15 pt-6">
              <h3 class="font-serif text-xl font-semibold">UNESCO 人类非物质文化遗产代表作名录</h3>
              <p class="mt-3 text-sm leading-8 text-ink/60">依据 2003 年《保护非物质文化遗产公约》建立，由缔约国申报并经政府间委员会审议。中国入选项目同时属于人类共同的文化财富，但“中国国家级非遗”并不等同于“中国入选 UNESCO 项目”。</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="paper-texture py-20 lg:py-28">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="max-w-2xl">
          <p class="text-xs text-cinnabar">从认识走向尊重</p>
          <h2 class="mt-4 font-serif text-3xl font-semibold sm:text-4xl">保护的，是文化继续生长的能力</h2>
        </div>
        <div class="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          <article v-for="principle in principles" :key="principle.title" class="border-t border-ink/20 pt-6">
            <component :is="principle.icon" :size="27" :stroke-width="1.4" class="text-cinnabar" />
            <h3 class="mt-5 font-serif text-xl font-semibold">{{ principle.title }}</h3>
            <p class="mt-3 text-sm leading-7 text-ink/55">{{ principle.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="bg-paper-light py-20 lg:py-28" id="faq">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="grid gap-10 lg:grid-cols-[.65fr_1.35fr] lg:gap-20">
          <div>
            <p class="text-xs text-cinnabar">直接回答常见疑问</p>
            <h2 class="mt-4 font-serif text-3xl font-semibold leading-relaxed">非遗名录<br />常见问题</h2>
            <p class="mt-5 max-w-sm text-sm leading-7 text-ink/50">答案与结构化数据同步维护，并附可核验的官方来源。数据同步时间：{{ new Date(metadata.syncedAt).toLocaleDateString('zh-CN') }}。</p>
          </div>
          <div class="border-t border-ink/20">
            <details v-for="(faq, index) in heritageFaqs" :key="faq.question" :open="index === 0" class="group border-b border-ink/15 py-6">
              <summary class="cursor-pointer list-none pr-8 font-serif text-lg font-semibold leading-8 text-ink marker:hidden hover:text-cinnabar">{{ faq.question }}</summary>
              <div class="pt-4 text-sm leading-8 text-ink/65">
                <p>{{ faq.answer }}</p>
                <a :href="faq.source" target="_blank" rel="noopener noreferrer" class="mt-3 inline-flex items-center gap-1.5 border-b border-cinnabar/40 text-xs text-cinnabar hover:border-cinnabar">{{ faq.sourceLabel }} <ArrowUpRight :size="13" /></a>
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-cinnabar text-paper">
      <div class="mx-auto flex max-w-site flex-col gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div><h2 class="font-serif text-2xl font-semibold sm:text-3xl">从一项遗产开始，走近一种生活</h2><p class="mt-3 text-sm text-paper/70">按国家探索世界，或按省市寻访中国。</p></div>
        <div class="flex flex-wrap gap-3"><RouterLink to="/world" class="inline-flex items-center gap-3 bg-paper px-5 py-3 text-sm text-cinnabar-dark">探索世界非遗 <ArrowRight :size="16" /></RouterLink><RouterLink to="/national" class="inline-flex items-center gap-3 border border-paper/50 px-5 py-3 text-sm">查询国家级名录 <ArrowRight :size="16" /></RouterLink></div>
      </div>
    </section>

    <div class="bg-paper-light py-6 text-center text-xs text-ink/45">资料参考：<a href="https://ich.unesco.org/en/convention" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 border-b border-ink/30 text-ink/65 hover:text-cinnabar">UNESCO《保护非物质文化遗产公约》 <ArrowUpRight :size="12" /></a></div>
  </div>
</template>
