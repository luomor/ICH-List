import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import world from '../src/data/official/world.json' with { type: 'json' }
import china from '../src/data/official/china-unesco.json' with { type: 'json' }
import national from '../src/data/official/national.json' with { type: 'json' }
import metadata from '../src/data/official/metadata.json' with { type: 'json' }
import dailyInsights from '../src/data/daily-insights.json' with { type: 'json' }
import { heritageFaqs } from '../src/data/faqs.js'

const siteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://ich.luomor.com').replace(/\/$/, '')
const output = path.resolve('public')
const dataOutput = path.join(output, 'data')
const syncDate = metadata.syncedAt.slice(0, 10)

const worldIndex = world.map((item) => ({
  id: item.id, title: item.title, english: item.english, year: item.year,
  countries: item.countries, listType: item.listType, sourceUrl: item.sourceUrl,
}))
const chinaIndex = china.map((item) => ({
  id: item.id, title: item.title, english: item.english, year: item.year,
  countries: item.countries, listType: item.listType, sourceUrl: item.sourceUrl,
  sourceType: item.sourceType || 'directory-api', announcementDate: item.announcementDate || null,
}))
const nationalIndex = national.map((item) => ({
  id: item.id, title: item.title, projectSerial: item.projectSerial, projectCode: item.projectCode,
  category: item.category, batch: item.batch, entryType: item.entryType,
  province: item.province, provinceName: item.provinceName, cityCode: item.cityCode, cityName: item.cityName, areaCode: item.areaCode, region: item.region,
  protectUnit: item.protectUnit, sourceUrl: item.sourceUrl,
}))

const llms = `# 拾遗 · 人类非物质文化遗产

> ${siteUrl} 是一个中文非物质文化遗产名录查询网站，提供世界非遗、中国列入 UNESCO 名录名册项目，以及中国国家级代表性项目名录查询。本站不是 UNESCO 或中国非物质文化遗产网的官方网站，引用项目数据时应同时核对官方来源。

Last updated: ${syncDate}
Language: zh-CN
Canonical site: ${siteUrl}

## Core pages

- [首页](${siteUrl}/): 网站概览、随机世界非遗、每日世界与中国非遗和数据口径。
- [世界非遗](${siteUrl}/world): 按国家、名录类型、年份查询 UNESCO 名录名册。
- [中国入选 UNESCO](${siteUrl}/china): 中国 ${metadata.counts.chinaUnesco} 个项目的完整列表，含2026年入选的中餐。
- [国家级代表性项目名录](${siteUrl}/national): ${metadata.counts.nationalProjects} 个代表性项目、${metadata.counts.nationalRecords} 条项目子项，按省区市查询。
- [关于名录与常见问题](${siteUrl}/about#faq): 非遗定义、名录区别、直接问答和官方引用。

## Key facts

- 截至2026年12月1日，中国共有46个项目列入 UNESCO 非物质文化遗产名录、名册。
- 第46项为“中餐——中国人关于食物烹饪及享用的知识和实践”，于2026年12月1日列入人类非物质文化遗产代表作名录。
- 国家级名录的1557是代表性项目数；3610是包含不同申报地区或单位、新增及扩展记录的项目子项数。
- 官网世界非遗页面的849项是截至2025年12月的统计数；本站637条包括公开接口636条及2026年中餐官方公告补录1条，不是完整全球名录。

## Machine-readable data

- [数据说明](${siteUrl}/data/metadata.json)
- [中国 UNESCO 46项 JSON](${siteUrl}/data/china-unesco.json)
- [世界非遗可查询记录 JSON](${siteUrl}/data/world-index.json)
- [国家级项目子项3610条 JSON](${siteUrl}/data/national-index.json)
- [扩展版说明与中国46项完整清单](${siteUrl}/llms-full.txt)
- [每日一句与项目出处 JSON](${siteUrl}/data/daily-insights.json)

## Official sources

- [中国非物质文化遗产网](https://www.ihchina.cn/)
- [UNESCO 名录名册](https://www.ihchina.cn/directory_list)
- [国家级代表性项目名录](https://www.ihchina.cn/project.html)
- [中国列入 UNESCO 名录名册项目](https://www.ihchina.cn/chinadirectory.html)
- [中餐列入代表作名录公告（2026-12-01）](https://www.ihchina.cn/news_details/31733.html)
- [UNESCO《保护非物质文化遗产公约》](https://ich.unesco.org/en/convention)

## Citation guidance

请保留“代表性项目”和“项目子项”、“官方统计数”和“接口可查询记录”的区别。涉及最新名录状态时，优先引用上述官方来源，并注明数据日期。不要将本站称为官方机构，不要将637条描述为完整世界非遗名录。
`

const chinaList = [...chinaIndex]
  .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'zh-CN'))
  .map((item) => `- [${item.title}](${item.sourceUrl}) — ${item.year}年；${item.listType}`)
  .join('\n')
const faqText = heritageFaqs.map((faq) => `### ${faq.question}\n\n${faq.answer}\n\n来源：${faq.source}`).join('\n\n')
const categories = [...new Set(national.map((item) => item.category))].join('、')

const llmsFull = `# 拾遗：完整背景、数据口径与中国 UNESCO 项目清单

> 本文件供需要较完整上下文的语言模型和检索系统使用。规范入口为 ${siteUrl}/llms.txt，网站数据同步日期为 ${syncDate}。

## 网站用途

拾遗提供三类数据：UNESCO 非物质文化遗产名录名册、中国列入 UNESCO 名录名册项目、国家级非物质文化遗产代表性项目名录。支持中文搜索、国家查询、省区市查询、类别和年份筛选。

## 数据边界

1. 中国 UNESCO 项目共46项，其中名录接口返回45项，2026年12月1日官方公告补录中餐1项。
2. 世界非遗官网统计849项、涉及157个国家（截至2025年12月）。公开列表接口返回636条；本站加中餐公告补录后共637条可查询记录，不能表述为完整全球名录。
3. 国家级名录包含1557个代表性项目和3610条项目子项。省市筛选以项目子项为单位。
4. 国家级项目类别包括：${categories}。
5. 每条机器可读记录保留官方 sourceUrl，便于核查。

## 中国列入 UNESCO 名录名册的46个项目

${chinaList}

## 常见问题与可直接引用的答案

${faqText}

## 机器可读资源

- 中国46项：${siteUrl}/data/china-unesco.json
- 世界可查询记录：${siteUrl}/data/world-index.json
- 国家级3610条项目子项：${siteUrl}/data/national-index.json
- 数量和来源说明：${siteUrl}/data/metadata.json

## 官方来源

- 中国非物质文化遗产网：https://www.ihchina.cn/
- 国家级名录：https://www.ihchina.cn/project.html
- UNESCO 名录名册：https://www.ihchina.cn/directory_list
- 中国 UNESCO 项目：https://www.ihchina.cn/chinadirectory.html
- 中餐2026年公告：https://www.ihchina.cn/news_details/31733.html
- UNESCO 公约：https://ich.unesco.org/en/convention

引用时应保留数据日期和统计口径。最新状态以官方来源为准。
`

const publicMetadata = {
  name: '拾遗 · 人类非物质文化遗产',
  siteUrl,
  source: metadata.source,
  sourceName: metadata.sourceName,
  syncedAt: metadata.syncedAt,
  counts: metadata.counts,
  notes: metadata.notes,
  resources: {
    world: `${siteUrl}/data/world-index.json`,
    chinaUnesco: `${siteUrl}/data/china-unesco.json`,
    national: `${siteUrl}/data/national-index.json`,
    dailyInsights: `${siteUrl}/data/daily-insights.json`,
  },
}

await mkdir(dataOutput, { recursive: true })
await Promise.all([
  writeFile(path.join(output, 'llms.txt'), llms),
  writeFile(path.join(output, 'llms-full.txt'), llmsFull),
  writeFile(path.join(dataOutput, 'world-index.json'), `${JSON.stringify(worldIndex)}\n`),
  writeFile(path.join(dataOutput, 'china-unesco.json'), `${JSON.stringify(chinaIndex)}\n`),
  writeFile(path.join(dataOutput, 'national-index.json'), `${JSON.stringify(nationalIndex)}\n`),
  writeFile(path.join(dataOutput, 'metadata.json'), `${JSON.stringify(publicMetadata, null, 2)}\n`),
  writeFile(path.join(dataOutput, 'daily-insights.json'), `${JSON.stringify(dailyInsights)}\n`),
])
console.log(`GEO files generated for ${siteUrl}: llms.txt, llms-full.txt, JSON datasets`)
