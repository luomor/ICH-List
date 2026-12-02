<script setup>
import { computed } from 'vue'
import { ArrowRight, ArrowUpRight, MessagesSquare, Drama, UsersRound, Hammer, Sprout } from 'lucide-vue-next'
import HeritageCard from '../components/HeritageCard.vue'
import { worldHeritage, chinaHeritage } from '../data/heritage'
import metadata from '../data/official/metadata.json'

const emit = defineEmits(['open-detail'])
const featuredWorld = computed(() => ['flamenco', 'batik', 'kabuki'].map((id) => worldHeritage.find((item) => item.id === id)))
const kunqu = worldHeritage.find((item) => item.id === 'kunqu')
const tea = worldHeritage.find((item) => item.id === 'tea-china')
const opera = chinaHeritage.find((item) => item.id === 'peking-opera')
const popularProvinces = ['北京市', '江苏省', '浙江省', '福建省', '广东省', '四川省', '云南省', '贵州省']
const domains = [
  { icon: MessagesSquare, title: '口头传统和表现形式', text: '史诗、神话、歌谣与作为传承媒介的语言。' },
  { icon: Drama, title: '表演艺术', text: '音乐、舞蹈、戏剧、曲艺等现场艺术表达。' },
  { icon: UsersRound, title: '社会实践与节庆', text: '人生礼仪、节庆活动、游戏与社会习俗。' },
  { icon: Sprout, title: '有关自然界的知识', text: '有关自然和宇宙的知识、实践与生活智慧。' },
  { icon: Hammer, title: '传统手工艺', text: '制作工具、器物与艺术品的技艺和相关知识。' },
]
</script>

<template>
  <div>
    <section class="pine-texture relative overflow-hidden text-paper">
      <span aria-hidden="true" class="pointer-events-none absolute -right-8 top-2 select-none font-serif text-[320px] font-black leading-none text-white/[0.025] sm:text-[520px]">遗</span>
      <div class="relative mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="grid min-h-[620px] items-center gap-12 py-14 lg:grid-cols-[1.03fr_.97fr] lg:gap-8 lg:py-16 xl:min-h-[680px]">
          <div class="hero-enter relative z-10 max-w-2xl">
            <div class="mb-7 flex items-start gap-3 text-[10px] leading-5 tracking-[0.06em] text-paper/50 sm:items-center">
              <span class="mt-1.5 h-2 w-2 shrink-0 bg-cinnabar sm:mt-0"></span>
              <p>Representative List of the Intangible<br class="sm:hidden" /> Cultural Heritage of Humanity</p>
            </div>
            <h1 class="font-serif text-[48px] font-semibold leading-[1.28] tracking-[0.06em] sm:text-[64px] lg:text-[64px] xl:text-[76px]">
              看见文明<br /><span class="sm:pl-[1.2em]">活着的模样</span>
            </h1>
            <p class="mt-7 max-w-lg text-[15px] leading-8 text-paper/65">跨越山川与岁月，寻找那些仍在歌唱、舞动、制作和庆祝的文化。每一项非遗，都是一群人理解世界的方式。</p>
            <div class="mt-9 flex flex-wrap gap-3">
              <RouterLink to="/world" class="group inline-flex h-12 items-center gap-7 bg-cinnabar px-6 text-sm font-medium text-white transition-colors hover:bg-cinnabar-dark">
                探索世界非遗 <ArrowRight :size="17" class="transition-transform group-hover:translate-x-1" />
              </RouterLink>
              <RouterLink to="/national" class="inline-flex h-12 items-center border border-paper/30 px-6 text-sm text-paper transition-colors hover:border-paper/70 hover:bg-white/5">寻访中国非遗</RouterLink>
            </div>
            <div class="mt-9 flex items-center gap-4 text-xs text-paper/40">
              <span class="h-px w-8 bg-paper/25"></span>
              <p>遗产不在过去，而在每一次传承之中</p>
            </div>
          </div>

          <div class="hero-enter-delay relative mx-auto h-[440px] w-full max-w-[500px] sm:h-[540px] lg:h-[570px]">
            <div class="absolute right-1 top-3 h-32 w-32 rounded-full bg-cinnabar sm:h-44 sm:w-44"></div>
            <div class="absolute bottom-3 left-[8%] right-[12%] top-0 rounded-t-full border border-gold/35 sm:left-[12%] sm:right-[10%]"></div>
            <div class="absolute bottom-7 left-[12%] right-[16%] top-4 overflow-hidden rounded-t-full shadow-2xl sm:left-[16%] sm:right-[14%]">
              <img :src="kunqu.image" alt="昆曲戏曲人物艺术插画" class="h-full w-full object-cover" fetchpriority="high" />
              <div class="absolute inset-0 bg-gradient-to-t from-pine-deep/60 via-transparent to-gold/10"></div>
            </div>
            <div class="vertical-writing absolute right-0 top-[31%] hidden text-xs tracking-[0.35em] text-paper/55 sm:block">口传心授　世代相续</div>
            <button class="group absolute bottom-0 left-0 flex w-[245px] items-center gap-4 bg-paper p-4 text-left text-ink shadow-image sm:w-[285px] sm:p-5" @click="emit('open-detail', { ...kunqu, scope: 'world', location: '中国' })">
              <span class="min-w-0 flex-1">
                <span class="block text-[10px] tracking-[0.12em] text-cinnabar">中国 · 2008 年入选</span>
                <span class="mt-1.5 block font-serif text-2xl font-semibold">昆曲</span>
                <span class="mt-1 block truncate text-xs text-ink/50">一腔水磨，六百年风雅</span>
              </span>
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/20 transition-colors group-hover:border-cinnabar group-hover:bg-cinnabar group-hover:text-white"><ArrowUpRight :size="18" /></span>
            </button>
            <span class="seal absolute bottom-[105px] right-[2%] hidden h-16 w-16 items-center justify-center bg-cinnabar text-center font-serif text-base font-semibold leading-6 text-paper sm:flex">活态<br />传承</span>
          </div>
        </div>

        <div class="grid grid-cols-2 border-t border-white/15 py-7 md:grid-cols-4 lg:py-8">
          <div class="border-r border-white/15 px-2 first:pl-0 sm:px-7 lg:px-9">
            <p class="font-serif text-3xl font-medium sm:text-4xl">{{ metadata.counts.worldOfficial }} <span class="text-sm text-paper/45">项</span></p>
            <p class="mt-2 text-xs text-paper/45">人类非遗名录项目</p>
          </div>
          <div class="px-4 sm:px-7 md:border-r md:border-white/15 lg:px-9">
            <p class="font-serif text-3xl font-medium sm:text-4xl">{{ metadata.counts.worldCountriesOfficial }} <span class="text-sm text-paper/45">个</span></p>
            <p class="mt-2 text-xs text-paper/45">项目涉及国家</p>
          </div>
          <div class="mt-7 border-r border-white/15 px-2 sm:px-7 md:mt-0 lg:px-9">
            <p class="font-serif text-3xl font-medium sm:text-4xl">{{ metadata.counts.chinaUnesco }} <span class="text-sm text-paper/45">项</span></p>
            <p class="mt-2 text-xs text-paper/45">中国入选 UNESCO</p>
          </div>
          <div class="mt-7 px-4 sm:px-7 md:mt-0 lg:px-9">
            <p class="font-serif text-3xl font-medium sm:text-4xl">{{ metadata.counts.nationalProjects }} <span class="text-sm text-paper/45">项</span></p>
            <p class="mt-2 text-xs text-paper/45">国家级代表项目</p>
          </div>
        </div>
        <p class="pb-5 text-right text-[10px] text-paper/30">{{ metadata.sourceSnapshot }} · 数据来源：中国非物质文化遗产网</p>
      </div>
    </section>

    <section class="paper-texture">
      <div class="mx-auto grid max-w-site gap-8 px-5 py-20 sm:px-8 lg:grid-cols-[.7fr_1.3fr] lg:px-12 lg:py-28">
        <div class="flex items-start gap-4">
          <span class="mt-2 h-px w-10 bg-cinnabar"></span>
          <p class="font-serif text-lg text-cinnabar">遗产，不止于过去</p>
        </div>
        <div>
          <h2 class="max-w-4xl font-serif text-[28px] font-medium leading-[1.7] text-ink sm:text-[36px] lg:text-[40px]">不是封存于展柜里的旧物，<br class="hidden sm:block" />而是今天仍在发生的生活。</h2>
          <div class="mt-7 grid gap-5 text-sm leading-8 text-ink/60 md:grid-cols-2">
            <p>非物质文化遗产，由社区和群体世代相传，并随着环境与历史不断被重新创造。它为人们带来认同感和持续感。</p>
            <p>我们关注技艺背后的传承者，也关注技艺生长的土地。从一个国家到一座城市，循着地域，听见不同的文化回响。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-paper-light pb-24 lg:pb-32">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="mb-10 flex flex-col gap-5 border-t border-ink/15 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="mb-3 text-xs tracking-[0.08em] text-cinnabar">世界非遗 · 按国家探索</p>
            <h2 class="font-serif text-3xl font-semibold sm:text-4xl">世界辽阔，各美其美</h2>
          </div>
          <RouterLink to="/world" class="group inline-flex items-center gap-3 self-start text-sm text-ink/65 transition-colors hover:text-cinnabar sm:self-auto">查看全部世界非遗 <ArrowRight :size="17" class="transition-transform group-hover:translate-x-1" /></RouterLink>
        </div>
        <div class="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <HeritageCard v-for="(item, index) in featuredWorld" :key="item.id" :item="item" :eager="index === 0" @open="emit('open-detail', { ...item, scope: 'world', location: item.country })" />
        </div>
        <div class="mt-12 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-7">
          <span class="mr-3 text-xs text-ink/45">循着地域继续探索</span>
          <RouterLink v-for="country in ['中国', '日本', '印度', '法国', '墨西哥', '巴西']" :key="country" :to="`/world?country=${country}`" class="border border-ink/15 px-4 py-2 text-xs text-ink/65 transition-colors hover:border-cinnabar hover:text-cinnabar">{{ country }}</RouterLink>
        </div>
      </div>
    </section>

    <section class="pine-texture overflow-hidden text-paper">
      <div class="mx-auto max-w-site px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div class="grid items-center gap-14 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div>
            <p class="mb-5 text-xs tracking-[0.08em] text-gold">中国非遗 · 按省市寻访</p>
            <h2 class="font-serif text-4xl font-semibold leading-[1.5] sm:text-5xl">一方水土<br />养一方技艺</h2>
            <p class="mt-6 max-w-md text-sm leading-8 text-paper/60">从江南的一根丝线，到西北的一声花儿；从岭南的粤韵，到草原的长调。走进具体的地方，才能读懂技艺为何如此。</p>
            <RouterLink to="/national" class="group mt-8 inline-flex items-center gap-4 border-b border-gold/60 pb-2 text-sm text-paper transition-colors hover:border-gold hover:text-gold">按省市探索中国非遗 <ArrowRight :size="17" class="transition-transform group-hover:translate-x-1" /></RouterLink>
          </div>
          <div class="grid grid-cols-[1.15fr_.85fr] gap-4 sm:gap-6">
            <button class="group relative mt-10 aspect-[4/5] overflow-hidden text-left" @click="emit('open-detail', { ...tea, scope: 'world', location: '中国' })">
              <img :src="tea.image" alt="中国传统制茶技艺主题图片" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-gradient-to-t from-pine-deep/90 via-transparent to-transparent"></div>
              <span class="absolute bottom-6 left-5 right-4"><span class="text-xs text-paper/60">一杯茶里的中国</span><span class="mt-2 block font-serif text-xl font-semibold leading-relaxed sm:text-2xl">中国传统制茶技艺<br class="sm:hidden" />及其相关习俗</span></span>
            </button>
            <button class="group relative aspect-[4/5] overflow-hidden text-left" @click="emit('open-detail', { ...opera, scope: 'china', location: opera.province })">
              <img :src="opera.image" alt="京剧主题图片" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div class="absolute inset-0 bg-gradient-to-t from-pine-deep/90 via-transparent to-transparent"></div>
              <span class="absolute bottom-6 left-5 right-4"><span class="text-xs text-paper/60">生旦净丑 · 唱念做打</span><span class="mt-2 block font-serif text-2xl font-semibold">京剧</span></span>
            </button>
          </div>
        </div>
        <div class="mt-16 flex flex-wrap gap-x-2 gap-y-3 border-t border-white/15 pt-7">
          <RouterLink v-for="province in popularProvinces" :key="province" :to="`/national?province=${province}`" class="border border-white/15 px-4 py-2 text-xs text-paper/60 transition-colors hover:border-gold/70 hover:text-paper">{{ province.replace('省', '').replace('市', '') }}</RouterLink>
          <RouterLink to="/national" class="ml-auto inline-flex items-center gap-2 px-2 py-2 text-xs text-gold">全部省区市 <ArrowRight :size="14" /></RouterLink>
        </div>
      </div>
    </section>

    <section class="paper-texture py-20 lg:py-28">
      <div class="mx-auto max-w-site px-5 sm:px-8 lg:px-12">
        <div class="mx-auto max-w-2xl text-center">
          <p class="mb-4 text-xs text-cinnabar">理解非遗的五个领域</p>
          <h2 class="font-serif text-3xl font-semibold sm:text-4xl">文化，有千百种表达方式</h2>
          <p class="mt-5 text-sm leading-7 text-ink/55">它们往往彼此交融，共同构成一个社区的生活、记忆与精神世界。</p>
        </div>
        <div class="mt-12 grid border-y border-ink/15 sm:grid-cols-2 lg:grid-cols-5">
          <div v-for="(domain, index) in domains" :key="domain.title" class="group border-b border-ink/10 px-5 py-8 last:border-b-0 sm:odd:border-r lg:border-b-0 lg:border-r lg:last:border-r-0" :class="{ 'sm:border-b-0': index === 3 }">
            <component :is="domain.icon" :size="27" :stroke-width="1.35" class="text-cinnabar" />
            <h3 class="mt-6 font-serif text-lg font-semibold leading-7">{{ domain.title }}</h3>
            <p class="mt-3 text-xs leading-6 text-ink/50">{{ domain.text }}</p>
          </div>
        </div>
        <div class="mt-10 text-center"><RouterLink to="/about" class="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-cinnabar">了解名录与保护理念 <ArrowRight :size="16" /></RouterLink></div>
      </div>
    </section>
  </div>
</template>
