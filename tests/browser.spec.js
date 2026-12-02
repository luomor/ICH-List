import { test, expect } from '@playwright/test'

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

test('首页与世界非遗筛选、搜索和详情交互', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/')
  await expect(page.getByRole('heading', { name: '看见文明 活着的模样' })).toBeVisible()
  await expect(page.locator('section').first().locator('img')).toBeVisible()
  await loadAllImages(page)
  await page.screenshot({ path: 'artifacts/home-desktop.png', fullPage: true, animations: 'disabled' })

  await page.getByRole('link', { name: '世界非遗', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: '世界非遗', exact: true })).toBeVisible()
  await expect(page.locator('article').filter({ has: page.getByRole('button', { name: /查看.*详情/ }) })).toHaveCount(9)

  await page.getByLabel('选择国家').selectOption('中国')
  await expect(page.getByRole('button', { name: '查看昆曲详情' })).toBeVisible()
  await expect(page.getByRole('button', { name: '查看中国传统制茶技艺及其相关习俗详情' })).toBeVisible()
  await expect(page.locator('article')).toHaveCount(2)
  await expect.poll(() => page.locator('article img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true)
  await page.screenshot({ path: 'artifacts/world-filtered.png', fullPage: false, animations: 'disabled' })

  await page.getByRole('button', { name: '查看昆曲详情' }).click()
  await expect(page.getByRole('dialog', { name: '昆曲项目详情' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '如何活态传承' })).toBeVisible()
  await page.getByRole('button', { name: '关闭详情' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: '清空筛选' }).click()
  await page.getByRole('searchbox', { name: '搜索世界非遗' }).fill('没有这一项遗产')
  await expect(page.getByRole('heading', { name: '没有找到符合条件的项目' })).toBeVisible()
  await page.getByRole('button', { name: '查看全部项目' }).click()
  await expect(page.locator('article')).toHaveCount(9)

  await page.getByRole('button', { name: '搜索非遗项目' }).click()
  await page.getByRole('textbox', { name: '搜索关键词' }).fill('弗拉门戈')
  await expect(page.getByRole('button', { name: /西班牙.*弗拉门戈/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('中国非遗省市查询、重置和加载更多', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/china?province=江苏省')
  await expect(page.getByRole('heading', { name: '中国非遗', exact: true })).toBeVisible()
  await expect(page.getByLabel('选择省市')).toHaveValue('江苏省')
  await expect(page.locator('article')).toHaveCount(1)
  await expect(page.getByRole('button', { name: '查看昆曲详情' })).toBeVisible()

  await page.getByRole('button', { name: '清空筛选' }).click()
  await expect(page.locator('article')).toHaveCount(9)
  await page.getByRole('button', { name: '加载更多项目' }).click()
  await expect(page.locator('article')).toHaveCount(15)

  await page.getByRole('searchbox', { name: '搜索中国非遗' }).fill('粤剧')
  await expect(page.locator('article')).toHaveCount(1)
  await expect(page.getByRole('button', { name: '查看粤剧详情' })).toBeVisible()
  await page.getByRole('button', { name: '清空筛选' }).click()
  await page.getByRole('button', { name: '西南', exact: true }).click()
  await expect(page.getByRole('button', { name: '查看傣族泼水节详情' })).toBeVisible()
  await expect.poll(() => page.locator('article img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true)
  await page.screenshot({ path: 'artifacts/china-filtered.png', fullPage: false, animations: 'disabled' })
  expect(errors).toEqual([])
})

test('移动端导航和响应式布局', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '看见文明 活着的模样' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
  await loadAllImages(page)
  await page.screenshot({ path: 'artifacts/home-mobile.png', fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: '打开菜单' }).click()
  await expect(page.getByRole('navigation', { name: '移动端导航' })).toBeVisible()
  await page.getByRole('navigation', { name: '移动端导航' }).getByRole('link', { name: '中国非遗' }).click()
  await expect(page.getByRole('heading', { name: '中国非遗', exact: true })).toBeVisible()
  await page.getByLabel('选择省市').selectOption('北京市')
  await expect(page.locator('article')).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
})
