import { test } from '@playwright/test'

// Advertising integrations are production-only third-party behavior and can keep
// the browser load event open indefinitely. Do not let them block app assertions.
test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(?:pagead2\.googlesyndication\.com|fundingchoicesmessages\.google\.com)\//, (route) => route.abort())
})

export { test }

export async function goTo(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
}

export async function structuredData(page) {
  await page.waitForFunction(() => {
    const element = document.getElementById('seo-jsonld')
    return element && JSON.parse(element.textContent)['@graph']
  })
  return JSON.parse(await page.locator('#seo-jsonld').textContent())
}
