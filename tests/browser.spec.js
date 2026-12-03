import { expect } from '@playwright/test'
import { test, goTo } from './test-base'

async function loadAllImages(page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto'
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    window.scrollTo(0, 0)
  })
  // Remote editorial images are not part of the functional assertions.
  await page.waitForFunction(() => [...document.images].every((image) => image.complete), undefined, { timeout: 15_000 })
}

test('首页、世界非遗国家筛选和全局名录索引搜索', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  await goTo(page,'/')
  await expect(page.getByRole('heading', { name: '看见文明 活着的模样' })).toBeVisible()
  await loadAllImages(page)
  await page.screenshot({ path: 'artifacts/home-desktop.png', fullPage: true, animations: 'disabled' })

  await page.getByRole('link', { name: '世界非遗', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: '世界非遗', exact: true })).toBeVisible()
  await expect(page.locator('article')).toHaveCount(9)
  await page.getByLabel('选择国家').selectOption({ label: '中华人民共和国' })
  await expect(page.locator('article')).toHaveCount(9)
  await expect(page.locator('p').filter({ hasText: /^找到/ })).toContainText('46')
  await expect(page.getByRole('button', { name: '查看昆曲详情' })).toBeVisible()
  await page.screenshot({ path: 'artifacts/world-filtered.png', fullPage: false, animations: 'disabled' })

  await page.getByRole('button', { name: '查看昆曲详情' }).click()
  await expect(page.getByRole('dialog', { name: '昆曲项目详情' })).toBeVisible()
  await expect(page.getByRole('link', { name: '查看官方项目详情' })).toHaveAttribute('href', 'https://www.ihchina.cn/directory_details/11713')
  await page.getByRole('button', { name: '关闭详情' }).click()

  await page.getByRole('button', { name: '清空筛选' }).click()
  await page.getByRole('searchbox', { name: '搜索世界非遗' }).fill('没有这一项遗产')
  await expect(page.getByRole('heading', { name: '没有找到符合条件的项目' })).toBeVisible()
  await page.getByRole('button', { name: '查看全部记录' }).click()
  await expect(page.locator('article')).toHaveCount(9)

  await page.getByRole('button', { name: '搜索非遗项目' }).click()
  await page.getByRole('textbox', { name: '搜索关键词' }).fill('苗族古歌')
  await expect(page.getByRole('dialog').getByText('苗族古歌', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('dialog').getByText('国家级名录', { exact: true }).first()).toBeVisible()
  await page.keyboard.press('Escape')
  expect(errors).toEqual([])
})

test('中国 UNESCO 项目按类型和关键词查询', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await goTo(page,'/china')
  await expect(page.locator('h1')).toContainText('中国列入 UNESCO')
  await expect(page.locator('article')).toHaveCount(9)

  await page.getByRole('searchbox', { name: '搜索中国 UNESCO 项目' }).fill('粤剧')
  await expect(page.locator('article')).toHaveCount(1)
  await page.getByRole('button', { name: '查看粤剧详情' }).click()
  await expect(page.getByRole('dialog', { name: '粤剧项目详情' })).toBeVisible()
  await page.getByRole('button', { name: '关闭详情' }).click()
  await page.getByRole('button', { name: '清空筛选' }).click()
  await page.getByRole('searchbox', { name: '搜索中国 UNESCO 项目' }).fill('中餐')
  await expect(page.locator('article')).toHaveCount(1)
  await expect(page.getByText('中餐——中国人关于食物烹饪及享用的知识和实践', { exact: true })).toBeVisible()
  await page.locator('article button').click()
  await expect(page.getByRole('dialog')).toContainText('2026 年')
  await expect(page.getByRole('link', { name: '查看官方项目详情' })).toHaveAttribute('href', 'https://www.ihchina.cn/news_details/31733.html')
  await page.getByRole('button', { name: '关闭详情' }).click()
  await page.getByRole('button', { name: '清空筛选' }).click()

  await page.getByLabel('选择名录类型').selectOption({ label: '优秀保护实践名册' })
  await expect(page.locator('article')).toHaveCount(2)
  await expect(page.getByText('“赫哲族伊玛堪”保护计划', { exact: true })).toBeVisible()
  await page.screenshot({ path: 'artifacts/china-unesco-filtered.png', fullPage: false, animations: 'disabled' })
  expect(errors).toEqual([])
})

test('国家级 3610 条名录按省市筛选、加载和查看详情', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await goTo(page,'/national?province=江苏省')
  await expect(page.getByLabel('选择省市')).toHaveValue('江苏省')
  await expect(page.getByTestId('national-row')).toHaveCount(20)
  expect(await page.getByTestId('national-row').evaluateAll((rows) => rows.every((row) => row.textContent.includes('江苏省')))).toBeTruthy()
  await expect(page.getByLabel('选择地级市')).toBeEnabled()
  await page.getByLabel('选择地级市').selectOption('苏州市')
  await expect(page.getByTestId('national-row')).toHaveCount(20)
  expect(await page.getByTestId('national-row').evaluateAll((rows) => rows.every((row) => row.dataset.city === '苏州市'))).toBeTruthy()
  await page.getByLabel('选择省市').selectOption('浙江省')
  await expect(page.getByLabel('选择地级市')).toHaveValue('全部地级市')

  await goTo(page,'/national?province=江苏省&city=苏州市')
  await expect(page.getByLabel('选择地级市')).toHaveValue('苏州市')
  await expect(page.getByTestId('national-row')).toHaveCount(20)

  await page.getByRole('button', { name: '清空筛选' }).click()
  await expect(page.getByTestId('national-row')).toHaveCount(20)
  await page.getByRole('button', { name: '加载更多记录' }).click()
  await expect(page.getByTestId('national-row')).toHaveCount(40)

  await page.getByRole('searchbox', { name: '搜索国家级非遗' }).fill('苗族古歌')
  await expect(page.getByTestId('national-row')).toHaveCount(4)
  await page.getByTestId('national-row').first().click()
  await expect(page.getByRole('dialog')).toContainText('名录信息')
  await expect(page.getByRole('dialog')).toContainText('保护单位')
  await expect(page.getByRole('link', { name: '查看官方项目详情' })).toHaveAttribute('href', /project_details\/\d+\.html/)
  await page.getByRole('button', { name: '关闭详情' }).click()
  await page.screenshot({ path: 'artifacts/national-filtered.png', fullPage: false, animations: 'disabled' })
  expect(errors).toEqual([])
})

test('移动端导航、国家级省市查询和响应式布局', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await goTo(page,'/')
  await expect(page.getByRole('heading', { name: '看见文明 活着的模样' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
  await loadAllImages(page)
  await page.screenshot({ path: 'artifacts/home-mobile.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: '打开菜单' }).click()
  await page.getByRole('navigation', { name: '移动端导航' }).getByRole('link', { name: '国家级名录' }).click()
  await expect(page.getByRole('heading', { name: /国家级非物质文化遗产/ })).toBeVisible()
  await page.getByLabel('选择省市').selectOption('北京市')
  await expect(page.getByTestId('national-row')).toHaveCount(20)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
})
