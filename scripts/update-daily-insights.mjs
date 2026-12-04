import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import curatedInsights from '../src/data/curated-insights.json' with { type: 'json' }
import supplements from '../src/data/supplements/unesco.json' with { type: 'json' }

const BASE = 'https://www.ihchina.cn'

function decodeEntities(value = '') {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ldquo: '“', rdquo: '”' }
  return String(value).replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const radix = entity[1]?.toLowerCase() === 'x' ? 16 : 10
      const number = Number.parseInt(entity.slice(radix === 16 ? 2 : 1), radix)
      return Number.isFinite(number) ? String.fromCodePoint(number) : match
    }
    return entities[entity.toLowerCase()] ?? match
  })
}

function plainText(value = '') {
  return decodeEntities(decodeEntities(value))
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/[　\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchDirectory(country = 0) {
  const response = await fetch(`${BASE}/get/directory/list.html`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'User-Agent': 'ICH-List/1.0 (daily heritage insight update)',
    },
    body: new URLSearchParams({ page: 1, limit: 1000, way: 0, year: 0, country, type: 0, keyword: '' }),
    signal: AbortSignal.timeout(180_000),
  })
  if (!response.ok) throw new Error(`Official data request failed: HTTP ${response.status}`)
  return response.json()
}

function fallbackInsight(item) {
  const text = plainText(item.officialText)
  const sentences = text.split(/(?<=[。！？；])/).map((sentence) => sentence.trim()).filter(Boolean)
  const scored = sentences.map((sentence, index) => {
    let score = 0
    if (sentence.length >= 24 && sentence.length <= 85) score += 4
    if (/体现|见证|承载|凝聚|价值|意义|智慧|认同|传承|促进/.test(sentence)) score += 5
    if (/类别：|申报地区|入选.*名录/.test(sentence)) score -= 4
    if (index === 0) score += 1
    return { sentence, score }
  }).sort((a, b) => b.score - a.score)
  const selected = scored[0]?.sentence || text
  return selected.length > 95 ? `${selected.slice(0, 92).replace(/[，、；]\s*[^，、；]*$/, '')}…` : selected
}

function themeFor(text) {
  if (/相传|历史|千年|故事|记忆/.test(text)) return '非遗故事'
  if (/保护|传承|培养|延续/.test(text)) return '活态传承'
  return '遗产价值'
}

function normalize(item, scope) {
  return {
    sourceId: String(item.sourceId || item.id),
    scope,
    projectTitle: plainText(item.title),
    officialText: plainText(item.content || item.desc || item.description),
    sourceUrl: item.sourceUrl || `${BASE}/directory_details/${item.id}`,
  }
}

const [worldResponse, chinaResponse] = await Promise.all([fetchDirectory(0), fetchDirectory(990289)])
const worldItems = worldResponse.list.map((item) => normalize(item, 'world'))
for (const supplement of supplements) {
  if (!worldItems.some((item) => item.projectTitle === supplement.title)) worldItems.push(normalize(supplement, 'world'))
}
const chinaItems = chinaResponse.list.map((item) => normalize(item, 'china'))
for (const supplement of supplements) {
  if (!chinaItems.some((item) => item.projectTitle === supplement.title)) chinaItems.push(normalize(supplement, 'china'))
}

const items = [...worldItems, ...chinaItems].map((item) => {
  const curated = curatedInsights.find((entry) => entry.projectTitle === item.projectTitle)
  const text = curated?.text || fallbackInsight(item)
  return {
    id: `${item.scope}:${item.sourceId}`,
    projectTitle: item.projectTitle,
    scope: item.scope,
    theme: curated?.theme || themeFor(text),
    text,
    curated: Boolean(curated),
    sourceName: '中国非物质文化遗产网',
    sourceUrl: item.sourceUrl,
  }
})

const output = {
  updatedAt: new Date().toISOString(),
  source: BASE,
  counts: {
    world: worldItems.length,
    china: chinaItems.length,
    total: items.length,
    curatedProjects: curatedInsights.length,
  },
  items,
}

const file = path.resolve('src/data/daily-insights.json')
await writeFile(file, `${JSON.stringify(output, null, 2)}\n`)
console.log(`Daily insights updated: ${items.length} entries (${worldItems.length} world, ${chinaItems.length} China); ${curatedInsights.length} curated project texts`)
console.log(`Saved ${path.relative(process.cwd(), file)}`)
