import metadata from '../data/official/metadata.json'
import { heritageFaqs } from '../data/faqs'

const SITE_NAME = '拾遗 · 人类非物质文化遗产'
const DEFAULT_IMAGE = '/images/og-cover.png'
const DATASETS = {
  '/world': {
    name: '联合国教科文组织非物质文化遗产名录、名册可查询数据',
    dataPath: '/data/world-index.json',
    temporalCoverage: '2008/2026',
    sources: ['https://www.ihchina.cn/directory_list', 'https://www.ihchina.cn/news_details/31733.html'],
  },
  '/china': {
    name: '中国列入UNESCO非物质文化遗产名录、名册项目数据（46项）',
    dataPath: '/data/china-unesco.json',
    temporalCoverage: '2008/2026',
    sources: ['https://www.ihchina.cn/chinadirectory.html', 'https://www.ihchina.cn/news_details/31733.html'],
  },
  '/national': {
    name: '国家级非物质文化遗产代表性项目名录项目子项数据',
    dataPath: '/data/national-index.json',
    temporalCoverage: '2006/2021',
    sources: ['https://www.ihchina.cn/project.html'],
  },
}

function siteOrigin() {
  return (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '')
}

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = url
}

function updateStructuredData(route, title, description, url) {
  const origin = siteOrigin()
  const isCollection = ['/world', '/china', '/national'].includes(route.path)
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: SITE_NAME,
      url: `${origin}/`,
      inLanguage: 'zh-CN',
    },
    {
      '@type': isCollection ? 'CollectionPage' : 'WebPage',
      '@id': `${url}#webpage`,
      name: title,
      description,
      url,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': `${origin}/#website` },
      ...(isCollection ? { dateModified: metadata.syncedAt } : {}),
    },
  ]

  if (route.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: route.meta.title, item: url },
      ],
    })
  }

  const dataset = DATASETS[route.path]
  if (dataset) {
    graph[1].mainEntity = { '@id': `${url}#dataset` }
    graph.push({
      '@type': 'Dataset',
      '@id': `${url}#dataset`,
      name: dataset.name,
      description,
      url,
      inLanguage: 'zh-CN',
      dateModified: metadata.syncedAt,
      temporalCoverage: dataset.temporalCoverage,
      creator: { '@type': 'Organization', name: metadata.sourceName, url: metadata.source },
      isBasedOn: dataset.sources,
      citation: dataset.sources,
      distribution: {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: `${origin}${dataset.dataPath}`,
      },
    })
  }

  if (route.path === '/about') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: heritageFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    })
  }

  let script = document.getElementById('seo-jsonld')
  if (!script) {
    script = document.createElement('script')
    script.id = 'seo-jsonld'
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

export function applySeo(route) {
  const origin = siteOrigin()
  const path = route.path === '/' ? '/' : route.path.replace(/\/$/, '')
  const canonical = `${origin}${path}`
  const title = route.meta.seoTitle || `${route.meta.title} · ${SITE_NAME}`
  const description = route.meta.description || '探索世界与中国非物质文化遗产，按国家、省区市、类别和年份查询官方名录。'
  const image = `${origin}${DEFAULT_IMAGE}`

  document.title = title
  upsertMeta('name', 'description', description)
  upsertMeta('name', 'robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1')
  upsertMeta('property', 'og:locale', 'zh_CN')
  upsertMeta('property', 'og:type', 'website')
  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:title', title)
  upsertMeta('property', 'og:description', description)
  upsertMeta('property', 'og:url', canonical)
  upsertMeta('property', 'og:image', image)
  upsertMeta('property', 'og:image:width', '1200')
  upsertMeta('property', 'og:image:height', '630')
  upsertMeta('property', 'og:image:alt', '拾遗——人类非物质文化遗产名录')
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', title)
  upsertMeta('name', 'twitter:description', description)
  upsertMeta('name', 'twitter:image', image)
  upsertCanonical(canonical)
  updateStructuredData(route, title, description, canonical)
}
