import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import WorldView from '../views/WorldView.vue'
import ChinaView from '../views/ChinaView.vue'
import NationalView from '../views/NationalView.vue'
import AboutView from '../views/AboutView.vue'
import { applySeo } from '../seo'

const routes = [
  {
    path: '/', name: 'home', component: HomeView,
    meta: {
      title: '首页',
      seoTitle: '拾遗｜世界非遗、中国非遗与国家级代表性项目名录',
      description: '拾遗收录联合国教科文组织非物质文化遗产名录、名册，中国入选 UNESCO 的46个项目，以及1557个国家级代表性项目、3610条项目子项，支持按国家和省区市查询。',
    },
  },
  {
    path: '/world', name: 'world', component: WorldView,
    meta: {
      title: '世界非遗',
      seoTitle: '世界非遗名录｜按国家查询 UNESCO 非物质文化遗产',
      description: '查询联合国教科文组织人类非物质文化遗产代表作名录、急需保护的非物质文化遗产名录和优秀保护实践名册，按申报国家、名录类型和年份筛选。',
    },
  },
  {
    path: '/china', name: 'china', component: ChinaView,
    meta: {
      title: '中国入选 UNESCO',
      seoTitle: '中国列入 UNESCO 非遗名录名册项目｜46个项目完整查询',
      description: '查看中国列入联合国教科文组织非物质文化遗产名录、名册的46个项目，包括2026年入选的中餐，以及昆曲、京剧、春节、太极拳、中国传统制茶技艺等。',
    },
  },
  {
    path: '/national', name: 'national', component: NationalView,
    meta: {
      title: '国家级代表性项目名录',
      seoTitle: '国家级非物质文化遗产代表性项目名录｜按省市查询',
      description: '国家级非物质文化遗产代表性项目名录完整查询，涵盖1557个代表性项目、3610条项目子项，支持按省区市、地级市、十大类别、公布批次、项目编号和保护单位筛选。',
    },
  },
  {
    path: '/about', name: 'about', component: AboutView,
    meta: {
      title: '关于名录',
      seoTitle: '什么是非物质文化遗产｜UNESCO与中国国家级名录说明',
      description: '了解非物质文化遗产的定义、UNESCO三类名录与名册、中国国家级代表性项目名录，以及社区参与和活态传承的保护理念。',
    },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  },
})

router.afterEach((to) => applySeo(to))

export default router
