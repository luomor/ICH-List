import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { regionData } from 'element-china-area-data'

const BASE = 'https://www.ihchina.cn'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = path.join(ROOT, 'src/data/official')
const SUPPLEMENTS = path.join(ROOT, 'src/data/supplements/unesco.json')
const cityNames = {}
const areaToCity = {}
for (const province of regionData) {
  for (const city of province.children || []) {
    const cityCode = `${city.value}00`
    cityNames[cityCode] = city.label
    for (const area of city.children || []) areaToCity[area.value] = cityCode
  }
}

const provinceMap = {
  11: ['北京市', '华北'], 12: ['天津市', '华北'], 13: ['河北省', '华北'], 14: ['山西省', '华北'], 15: ['内蒙古自治区', '华北'],
  21: ['辽宁省', '东北'], 22: ['吉林省', '东北'], 23: ['黑龙江省', '东北'],
  31: ['上海市', '华东'], 32: ['江苏省', '华东'], 33: ['浙江省', '华东'], 34: ['安徽省', '华东'], 35: ['福建省', '华东'], 36: ['江西省', '华东'], 37: ['山东省', '华东'],
  41: ['河南省', '华中'], 42: ['湖北省', '华中'], 43: ['湖南省', '华中'],
  44: ['广东省', '华南'], 45: ['广西壮族自治区', '华南'], 46: ['海南省', '华南'], 81: ['香港', '华南'], 82: ['澳门', '华南'],
  50: ['重庆市', '西南'], 51: ['四川省', '西南'], 52: ['贵州省', '西南'], 53: ['云南省', '西南'], 54: ['西藏自治区', '西南'],
  61: ['陕西省', '西北'], 62: ['甘肃省', '西北'], 63: ['青海省', '西北'], 64: ['宁夏回族自治区', '西北'], 65: ['新疆维吾尔自治区', '西北'],
}

function decodeEntities(value = '') {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', mdash: '—', ndash: '–', hellip: '…' }
  return String(value)
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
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

function truncate(value, length) {
  const text = plainText(value)
  return text.length > length ? `${text.slice(0, length).trim()}…` : text
}

function absoluteImage(value) {
  if (!value || !/^\/(?:Uploads|uploadfiles)\//.test(value)) return ''
  return `${BASE}${value}`
}

async function fetchJson(endpoint, options = {}, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      console.log(`Fetching ${endpoint} (attempt ${attempt})`)
      const response = await fetch(`${BASE}${endpoint}`, {
        ...options,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'ICH-List/1.0 (public heritage catalogue sync)',
          ...options.headers,
        },
        signal: AbortSignal.timeout(300_000),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return await response.json()
    } catch (error) {
      if (attempt === attempts) throw error
      console.warn(`Request failed: ${error.message}; retrying…`)
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt))
    }
  }
}

function postParams(values) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
    body: new URLSearchParams(values),
  }
}

function normalizeWorld(item, countries) {
  const countryNames = plainText(item.country) || countries[item.area] || '多国联合申报'
  const listType = plainText(item.type) || '人类非物质文化遗产代表作名录'
  return {
    id: `unesco-${item.id}`,
    sourceId: String(item.id),
    scope: 'world',
    title: plainText(item.title),
    english: plainText(item.englishiname),
    year: Number(item.year) || null,
    country: countryNames,
    countries: countryNames.split(/[、，,]/).map((name) => name.trim()).filter(Boolean),
    category: listType,
    listType,
    nomination: item.way === '1' ? '联合申报' : '单独申报',
    image: absoluteImage(item.litpic),
    excerpt: truncate(item.desc || item.content, 130),
    description: truncate(item.content || item.desc, 800),
    sourceUrl: `${BASE}/directory_details/${item.id}`,
  }
}

function normalizeChina(item) {
  return { ...item, id: `china-${item.sourceId}`, scope: 'china' }
}

function normalizeNational(item) {
  const code = String(item.address || '')
  let [provinceName, region] = provinceMap[code.slice(0, 2)] || ['中直单位及其他', '其他']
  if (code === '990122') [provinceName, region] = ['新疆生产建设兵团', '西北']
  const batch = plainText(item.rx_time).replace(/\s+/g, '')
  const rawCityCode = String(item.city || '')
  const areaCode = String(item.area || '')
  const cityCode = cityNames[rawCityCode] ? rawCityCode : (areaToCity[areaCode] || '')
  const municipalities = ['北京市', '天津市', '上海市', '重庆市']
  const cityName = municipalities.includes(provinceName) ? provinceName : (cityNames[cityCode] || (provinceName === '中直单位及其他' ? provinceName : '省直辖及其他'))
  return {
    id: `national-${item.id}`,
    sourceId: String(item.id),
    scope: 'national',
    title: plainText(item.title),
    projectSerial: String(item.auto_id || ''),
    projectCode: plainText(item.num),
    category: plainText(item.type),
    batch,
    year: Number.parseInt(batch, 10) || null,
    entryType: plainText(item.cate),
    province: plainText(item.province),
    provinceName,
    cityCode,
    cityName,
    areaCode,
    region,
    protectUnit: plainText(item.protect_unit),
    image: '',
    excerpt: truncate(item.content, 130),
    description: '',
    sourceUrl: `${BASE}/project_details/${item.id}.html`,
  }
}

function toSearchItem(item) {
  return {
    id: item.id, sourceId: item.sourceId, scope: item.scope, title: item.title, english: item.english || '',
    year: item.year, country: item.country || '', category: item.category, listType: item.listType || '',
    province: item.province || '', provinceName: item.provinceName || '', cityCode: item.cityCode || '', cityName: item.cityName || '', region: item.region || '',
    batch: item.batch || '', entryType: item.entryType || '', projectCode: item.projectCode || '',
    projectSerial: item.projectSerial || '', protectUnit: item.protectUnit || '', image: item.image || '',
    excerpt: item.scope === 'national' ? '' : (item.excerpt || ''), description: '', sourceUrl: item.sourceUrl,
  }
}

function mergeSupplements(items, supplements) {
  const merged = [...items]
  for (const supplement of supplements) {
    if (!merged.some((item) => item.title === supplement.title)) merged.push(supplement)
  }
  return merged
}

async function main() {
  await mkdir(OUTPUT, { recursive: true })

  const [countryList, worldResponse, chinaResponse, supplements] = await Promise.all([
    fetchJson('/get/country.html'),
    fetchJson('/get/directory/list.html', postParams({ page: 1, limit: 1000, way: 0, year: 0, country: 0, type: 0, keyword: '' })),
    fetchJson('/get/directory/list.html', postParams({ page: 1, limit: 100, way: 0, year: 0, country: 990289, type: 0, keyword: '' })),
    readFile(SUPPLEMENTS, 'utf8').then(JSON.parse),
  ])
  const countries = Object.fromEntries(countryList.map((item) => [item.id, plainText(item.name)]))
  const world = mergeSupplements(worldResponse.list.map((item) => normalizeWorld(item, countries)), supplements)
  const china = mergeSupplements(
    chinaResponse.list.map((item) => normalizeChina(normalizeWorld(item, countries))),
    supplements.map(normalizeChina),
  )
  console.log(`UNESCO: ${world.length}/${worldResponse.total}; China UNESCO: ${china.length}/${chinaResponse.total}`)

  const nationalResponse = await fetchJson(`/getProject.html?${new URLSearchParams({
    province: '', rx_time: '', type: '', cate: '', keywords: '', category_id: 16, limit: 5000, p: 1,
  })}`)
  if (nationalResponse.list.length !== nationalResponse.total) {
    throw new Error(`National list incomplete: received ${nationalResponse.list.length} of ${nationalResponse.total}`)
  }
  const national = nationalResponse.list.map(normalizeNational)
  const nationalProjects = new Set(national.map((item) => `${item.projectSerial}-${item.projectCode}`)).size
  console.log(`National records: ${national.length}; unique projects: ${nationalProjects}`)

  const metadata = {
    source: BASE,
    sourceName: '中国非物质文化遗产网·中国非物质文化遗产数字博物馆',
    syncedAt: new Date().toISOString(),
    sourceSnapshot: '名录页统计截至2025年12月；中餐依据2026年12月1日官方公告补录',
    counts: {
      worldOfficial: 849,
      worldCountriesOfficial: 157,
      worldApiRecords: worldResponse.total,
      chinaApiRecords: chinaResponse.total,
      officialAnnouncementSupplements: world.length - worldResponse.list.length,
      worldImported: world.length,
      chinaUnesco: china.length,
      nationalRecords: national.length,
      nationalProjects,
    },
    notes: [
      '官网页面统计全球849项、涉及157个国家；其公开列表接口本次实际返回的数据条数以worldImported为准。',
      '国家级名录区分代表性项目与按申报地区或单位拆分的项目子项，页面筛选以项目子项为记录单位。',
      '中餐依据中国非物质文化遗产网2026年12月1日公告补录；名录接口收录后会按正式项目名称自动去重。',
      '中国UNESCO项目数量由名录接口与已核验官方公告合并计算，未根据二手资料补写项目。',
    ],
  }

  await Promise.all([
    writeFile(path.join(OUTPUT, 'world.json'), `${JSON.stringify(world)}\n`),
    writeFile(path.join(OUTPUT, 'china-unesco.json'), `${JSON.stringify(china)}\n`),
    writeFile(path.join(OUTPUT, 'national.json'), `${JSON.stringify(national)}\n`),
    writeFile(path.join(OUTPUT, 'search-index.json'), `${JSON.stringify([...world, ...china, ...national].map(toSearchItem))}\n`),
    writeFile(path.join(OUTPUT, 'metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`),
  ])
  console.log(`Saved normalized data to ${path.relative(ROOT, OUTPUT)}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
