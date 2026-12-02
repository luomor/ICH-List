import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
  { path: '/world', name: 'world', component: () => import('../views/WorldView.vue'), meta: { title: '世界非遗' } },
  { path: '/china', name: 'china', component: () => import('../views/ChinaView.vue'), meta: { title: '中国入选 UNESCO' } },
  { path: '/national', name: 'national', component: () => import('../views/NationalView.vue'), meta: { title: '国家级代表性项目名录' } },
  { path: '/about', name: 'about', component: () => import('../views/AboutView.vue'), meta: { title: '关于名录' } },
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

router.afterEach((to) => {
  document.title = `${to.meta.title} · 拾遗 | 人类非物质文化遗产`
})

export default router
