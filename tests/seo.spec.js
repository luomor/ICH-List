import { expect } from '@playwright/test'
import { test, goTo, structuredData } from './test-base'

const routes = [
  ['/', '拾遗｜世界非遗、中国非遗与国家级代表性项目名录', '46个项目'],
  ['/world', '世界非遗名录｜按国家查询 UNESCO 非物质文化遗产', '申报国家'],
  ['/china', '中国列入 UNESCO 非遗名录名册项目｜46个项目完整查询', '2026年入选的中餐'],
  ['/national', '国家级非物质文化遗产代表性项目名录｜按省市查询', '3610条项目子项'],
  ['/about', '什么是非物质文化遗产｜UNESCO与中国国家级名录说明', '活态传承'],
]

test('五个核心路由拥有独立 SEO 标题、描述和 canonical', async ({ page }) => {
  for (const [path, title, description] of routes) {
    await goTo(page,path)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', new RegExp(description))
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `http://127.0.0.1:5173${path}`)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `http://127.0.0.1:5173${path}`)
  }
})

test('筛选参数不产生重复 canonical，路由切换不累积 meta 标签', async ({ page }) => {
  await goTo(page,'/national?province=江苏省')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'http://127.0.0.1:5173/national')
  await goTo(page,'/china')
  await goTo(page,'/world')
  await expect(page.locator('meta[name="description"]')).toHaveCount(1)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
  await expect(page.locator('#seo-jsonld')).toHaveCount(1)
})

test('结构化数据包含网站、集合页、面包屑和数据更新时间', async ({ page }) => {
  await goTo(page,'/china')
  const data = await structuredData(page)
  expect(data['@context']).toBe('https://schema.org')
  expect(data['@graph'].some((item) => item['@type'] === 'WebSite')).toBeTruthy()
  const collection = data['@graph'].find((item) => item['@type'] === 'CollectionPage')
  expect(collection.name).toContain('46个项目')
  expect(collection.dateModified).toBeTruthy()
  expect(data['@graph'].some((item) => item['@type'] === 'BreadcrumbList')).toBeTruthy()
})

test('分享图片和首屏静态 SEO 标签可访问', async ({ request }) => {
  const image = await request.get('/images/og-cover.png')
  expect(image.ok()).toBeTruthy()
  expect(image.headers()['content-type']).toContain('image/png')
  expect((await image.body()).length).toBeGreaterThan(10_000)
  const home = await request.get('/')
  const html = await home.text()
  expect(html).toContain('拾遗｜世界非遗、中国非遗与国家级代表性项目名录')
  expect(html).toContain('application/ld+json')
  expect(html).toContain('site.webmanifest')
})
