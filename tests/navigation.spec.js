import { expect } from '@playwright/test'
import { test, goTo } from './test-base'

test('国家级菜单先进入页面，再异步加载完整数据', async ({ page }) => {
  await page.route(/national\.json/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    await route.continue()
  })
  await goTo(page, '/')
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '国家级名录' }).click()
  await expect(page.getByRole('heading', { name: /国家级非物质文化遗产/ })).toBeVisible()
  await expect(page.getByTestId('national-loading')).toContainText('正在异步加载国家级名录数据')
  await expect(page.getByTestId('national-row')).toHaveCount(20)
  await expect(page.getByTestId('national-loading')).toHaveCount(0)
})

test('世界与中国菜单均先显示页面和加载状态', async ({ page }) => {
  const cases = [
    { path: '/world', menu: '世界非遗', file: 'world.json', loading: 'world-loading' },
    { path: '/china', menu: '中国入选 UNESCO', file: 'china-unesco.json', loading: 'china-loading' },
  ]
  for (const item of cases) {
    await page.route(new RegExp(`${item.file.replace('.', '\\.')}`), async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700))
      await route.continue()
    })
    await goTo(page, '/')
    await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: item.menu }).click()
    await expect(page.getByRole('heading', { name: item.menu === '世界非遗' ? '世界非遗' : /中国列入 UNESCO/ })).toBeVisible()
    await expect(page.getByTestId(item.loading)).toBeVisible()
    await expect(page.locator('article')).toHaveCount(9)
    await expect(page.getByTestId(item.loading)).toHaveCount(0)
    await page.unroute(new RegExp(`${item.file.replace('.', '\\.')}`))
  }
})

test('重复点击国家级名录会清除旧筛选并回到页面顶部', async ({ page }) => {
  await goTo(page, '/national?province=江苏省&city=苏州市')
  await expect(page.getByLabel('选择省市')).toHaveValue('江苏省')
  await expect(page.getByLabel('选择地级市')).toHaveValue('苏州市')

  const link = page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '国家级名录' })
  await link.click()
  await expect(page.getByLabel('选择省市')).toHaveValue('全部省区市')
  await expect(page.getByLabel('选择地级市')).toHaveValue('全部地级市')
  await expect(page.getByTestId('national-row')).toHaveCount(20)

  await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }))
  await link.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(100)
})
