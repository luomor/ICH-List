import { expect } from '@playwright/test'
import { test, goTo } from './test-base'

test('首页随机展示三项非遗，换一批不重复当前项目', async ({ page }) => {
  await goTo(page, '/')
  const cards = page.locator('#random-world article')
  await expect(cards).toHaveCount(3)
  const firstBatch = await cards.evaluateAll((items) => items.map((item) => item.dataset.heritageId))

  await page.getByRole('button', { name: '随机换一批非遗项目' }).click()
  const secondBatch = await cards.evaluateAll((items) => items.map((item) => item.dataset.heritageId))
  expect(secondBatch).toHaveLength(3)
  expect(new Set(secondBatch).size).toBe(3)
  expect(secondBatch.every((id) => !firstBatch.includes(id))).toBeTruthy()
})

test('每日世界与中国非遗同日保持不变，跨日分别更新', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-03T01:00:00Z'))
  await goTo(page, '/')
  const worldTitle = page.locator('[data-daily-scope="world"] h3')
  const chinaTitle = page.locator('[data-daily-scope="china"] h3')
  const heroTitle = page.locator('#hero-daily-title')
  await expect(worldTitle).toBeVisible()
  await expect(chinaTitle).toBeVisible()
  await expect(heroTitle).toBeVisible()
  const firstWorld = await worldTitle.textContent()
  const firstChina = await chinaTitle.textContent()
  const firstHero = await heroTitle.textContent()

  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(worldTitle).toHaveText(firstWorld)
  await expect(chinaTitle).toHaveText(firstChina)
  await expect(heroTitle).toHaveText(firstHero)
  await page.getByRole('button', { name: '了解今日中国非遗' }).click()
  await expect(page.getByRole('dialog', { name: `${firstChina}项目详情` })).toBeVisible()
  await page.getByRole('button', { name: '关闭详情' }).click()

  await page.clock.setFixedTime(new Date('2026-12-04T01:00:00Z'))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(worldTitle).toBeVisible()
  await expect(chinaTitle).toBeVisible()
  expect(await worldTitle.textContent()).not.toBe(firstWorld)
  expect(await chinaTitle.textContent()).not.toBe(firstChina)
  expect(await heroTitle.textContent()).not.toBe(firstHero)
})
