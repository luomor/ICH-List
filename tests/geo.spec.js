import { expect } from '@playwright/test'
import { test, goTo, structuredData } from './test-base'

test('llms 文件提供规范入口、数据口径和46项完整清单', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text()
  expect(llms).toContain('https://ich.luomor.com')
  expect(llms).toContain('中国共有46个项目')
  expect(llms).toContain('不要将637条描述为完整世界非遗名录')
  expect(llms).toContain('/data/national-index.json')

  const full = await (await request.get('/llms-full.txt')).text()
  expect(full).toContain('中餐——中国人关于食物烹饪及享用的知识和实践')
  const projectRows = full.split('\n').filter((line) => line.startsWith('- [') && /— \d{4}年；/.test(line))
  expect(projectRows).toHaveLength(46)
})

test('机器可读 JSON 数据集条数与网站统计一致', async ({ request }) => {
  const [chinaResponse, worldResponse, nationalResponse, metadataResponse, insightResponse] = await Promise.all([
    request.get('/data/china-unesco.json'), request.get('/data/world-index.json'),
    request.get('/data/national-index.json'), request.get('/data/metadata.json'),
    request.get('/data/daily-insights.json'),
  ])
  const china = await chinaResponse.json()
  const world = await worldResponse.json()
  const national = await nationalResponse.json()
  const metadata = await metadataResponse.json()
  const insights = await insightResponse.json()
  expect(china).toHaveLength(46)
  expect(world).toHaveLength(637)
  expect(national).toHaveLength(3610)
  expect(china.find((item) => item.title.startsWith('中餐——')).year).toBe(2026)
  expect(china.every((item) => item.sourceUrl.startsWith('https://www.ihchina.cn/'))).toBeTruthy()
  expect(metadata.siteUrl).toBe('https://ich.luomor.com')
  expect(insights.items).toHaveLength(683)
  expect(insights.items.filter((item) => item.scope === 'china' && item.curated)).toHaveLength(46)
})

test('FAQ 可见正文与 FAQPage 结构化数据一致', async ({ page }) => {
  await goTo(page,'/about#faq')
  await expect(page.locator('#faq')).toBeVisible()
  await expect(page.locator('#faq h2')).toContainText('非遗名录')
  const data = await structuredData(page)
  const faqPage = data['@graph'].find((item) => item['@type'] === 'FAQPage')
  expect(faqPage.mainEntity).toHaveLength(6)
  for (const question of faqPage.mainEntity) {
    await expect(page.getByText(question.name, { exact: true })).toBeVisible()
    await expect(page.getByText(question.acceptedAnswer.text, { exact: true })).toBeAttached()
  }
})

test('Dataset 结构化数据提供下载地址与官方引用，robots 允许 AI 搜索爬虫', async ({ page, request }) => {
  await goTo(page,'/china')
  const data = await structuredData(page)
  const dataset = data['@graph'].find((item) => item['@type'] === 'Dataset')
  expect(dataset.name).toContain('46项')
  expect(dataset.distribution.contentUrl).toBe('http://127.0.0.1:5173/data/china-unesco.json')
  expect(dataset.isBasedOn).toContain('https://www.ihchina.cn/news_details/31733.html')

  const robots = await (await request.get('/robots.txt')).text()
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot']) {
    expect(robots).toContain(`User-agent: ${bot}`)
  }
  expect(robots).toContain('Sitemap: https://ich.luomor.com/sitemap.xml')
})
