import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'

const port = 4187
const previewOrigin = `http://127.0.0.1:${port}`
const siteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://ich.luomor.com').replace(/\/$/, '')
const routes = ['/', '/world', '/china', '/national', '/about']
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  stdio: ['ignore', 'pipe', 'pipe'],
})
let browser

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(previewOrigin)
      if (response.ok) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error('Vite preview did not start')
}

async function cleanup() {
  if (browser) await browser.close()
  if (!server.killed) server.kill('SIGTERM')
}

try {
  await waitForServer()
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true })
  } catch {
    browser = await chromium.launch({ headless: true })
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })

  for (const route of routes) {
    await page.goto(`${previewOrigin}${route}`, { waitUntil: 'domcontentloaded' })
    await page.locator('h1').first().waitFor({ state: 'visible' })
    if (route === '/') {
      await page.locator('#random-world article').first().waitFor({ state: 'visible' })
      await page.locator('[data-daily-scope="world"]').waitFor({ state: 'visible' })
      await page.locator('[data-daily-scope="china"]').waitFor({ state: 'visible' })
    }
    if (route === '/world' || route === '/china') {
      await page.locator('article').first().waitFor({ state: 'visible' })
    }
    if (route === '/national') {
      await page.locator('[data-testid="national-row"]').first().waitFor({ state: 'visible' })
    }
    if (route === '/about') {
      await page.locator('#faq').waitFor({ state: 'visible' })
    }
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-prerendered', 'true')
      document.documentElement.style.scrollBehavior = 'auto'
    })
    const html = (await page.content()).replaceAll(previewOrigin, siteUrl)
    const directory = route === '/' ? path.resolve('dist') : path.resolve('dist', route.slice(1))
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, 'index.html'), `<!doctype html>\n${html.replace(/^<!doctype html>\s*/i, '')}`)
    console.log(`Prerendered ${route}`)
  }
} finally {
  await cleanup()
}
