import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import metadata from '../src/data/official/metadata.json' with { type: 'json' }

const output = path.resolve('dist')
const configuredUrl = process.env.SITE_URL || process.env.VITE_SITE_URL || process.env.URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
const siteUrl = new URL(configuredUrl || 'https://ich.luomor.com').href.replace(/\/$/, '')
if (!configuredUrl) console.log('SITE_URL is not set; using the configured production domain https://ich.luomor.com')
const lastmod = metadata.syncedAt.slice(0, 10)
const routes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/world', priority: '0.9', changefreq: 'weekly' },
  { path: '/china', priority: '0.9', changefreq: 'weekly' },
  { path: '/national', priority: '0.9', changefreq: 'weekly' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
]

const urls = routes.map((route) => `  <url>
    <loc>${siteUrl}${route.path === '/' ? '/' : route.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
const robots = `# AI search and answer engines\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Claude-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nUser-agent: Bytespider\nUser-agent: meta-externalagent\nAllow: /\n\nUser-agent: *\nAllow: /\nDisallow: /artifacts/\nDisallow: /test-results/\n\nSitemap: ${siteUrl}/sitemap.xml\n`

await mkdir(output, { recursive: true })
await Promise.all([
  writeFile(path.join(output, 'sitemap.xml'), sitemap),
  writeFile(path.join(output, 'robots.txt'), robots),
])
console.log(`SEO files generated for ${siteUrl}`)
