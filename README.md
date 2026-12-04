# 拾遗 · 人类非物质文化遗产

以 Vue 3、Vite 和 Tailwind CSS 构建的响应式非遗名录网站。数据来自中国非物质文化遗产网·中国非物质文化遗产数字博物馆的公开页面和接口。

线上地址：[https://ich.luomor.com](https://ich.luomor.com)

## 三类名录

| 页面 | 路由 | 查询能力 | 当前数据 |
| --- | --- | --- | --- |
| 世界非遗 | `/world` | 国家、名录类型、年份、关键词 | 接口 636 条＋2026 年官方公告补录 1 条，共 637 条；官网 2025 年统计为 849 项 |
| 中国入选 UNESCO | `/china` | 名录类型、年份、关键词 | **46 项**：名录接口 45 项＋2026 年中餐官方公告 1 项 |
| 国家级代表性项目名录 | `/national` | 省区市、地级市、区域、类别、批次、关键词 | 1557 个代表性项目、3610 条项目子项 |

### 数据口径

- 官网页面标注的全球统计截至 **2025 年 12 月**：849 项、涉及 157 个国家。其公开列表接口返回 636 条，另补入 2026 年中餐官方公告 1 条。网站分别展示官方统计数、接口条目与公告补录，不将其宣称为完整全球名录。
- 中国 UNESCO 页面共 **46 项**：名录接口 45 项，另依据中国非物质文化遗产网 2026 年 12 月 1 日公告补录“中餐——中国人关于食物烹饪及享用的知识和实践”。补录保存在 `src/data/supplements/unesco.json`，接口收录后同步脚本会按正式项目名称自动去重。
- 国家级名录的 **1557** 按代表性项目序号统计；**3610** 是包含不同申报地区或单位、新增及扩展记录的项目子项数。省市筛选以项目子项为单位。
- 每条数据保留官方详情链接，最新信息以官方发布为准。

## 功能

- 首页随机非遗：随机展示3项世界非遗，“换一批”避开当前批次
- 每日一句：首屏按当天推荐项目展示入选理由、非遗故事或遗产价值，并附官方出处；精选文案覆盖中国46项
- 每日非遗：按中国时区日期分别确定一个世界非遗和一个中国非遗，同日稳定、跨日更新
- 世界非遗：三类 UNESCO 名录／名册，支持国家组合筛选与排序
- 中国入选 UNESCO：独立展示中国项目、名录类型和列入／入选年份
- 国家级名录：完整项目子项，支持省区市与地级市两级联动，以及区域、中直单位查询
- 全局搜索：跨三类数据搜索名称、国家、地区、编号和保护单位，快捷键 `/`
- 项目详情：官方摘要、项目编号、批次、申报地区、保护单位和来源链接
- 响应式导航、空结果、筛选重置、分批加载
- 菜单页面组件直接打开，世界、中国及国家级名录 JSON 均在页面挂载后异步加载，并提供骨架屏与失败重试
- 官方数据同步脚本和 Playwright 浏览器测试

## 本地运行

```bash
npm install
npm run dev
```

默认地址：`http://localhost:5173`

```bash
npm run build       # 生产构建，输出至 dist/
npm run preview     # 预览生产构建
npm run test:e2e    # 使用本机 Google Chrome 运行浏览器测试
```

部署使用 history 路由，服务端需将未知路径回退到 `index.html`。

## SEO 与预渲染

已配置：

- 五个核心路由独立的标题、描述、canonical 和 Open Graph／Twitter 标签
- WebSite、CollectionPage、BreadcrumbList JSON-LD 结构化数据
- 筛选参数 canonical 归一，避免重复页面
- `robots.txt`、`sitemap.xml`、`site.webmanifest`
- 1200×630 社交分享封面 `public/images/og-cover.png`
- 无 JavaScript 时的基础正文与导航
- 首页、世界非遗、中国 UNESCO、国家级名录、关于名录的静态 HTML 预渲染

普通构建会生成 sitemap 和 robots：

```bash
npm run build
```

生产域名已在 `.env.production` 中配置为 `https://ich.luomor.com`，直接运行即可生成正式域名的 SEO 文件：

```bash
npm run build:seo
```

如需部署到其他域名，可在构建时覆盖：

```bash
SITE_URL=https://其他域名 VITE_SITE_URL=https://其他域名 npm run build:seo
```

预渲染输出位于 `dist/`。工具使用本机 Chrome；没有 Chrome 的环境可先运行 `npx playwright install chromium`。部署后可提交 `https://ich.luomor.com/sitemap.xml`。

## GEO（生成式引擎优化）

已提供面向 AI 搜索、问答引擎和语言模型的可核验内容：

- `https://ich.luomor.com/llms.txt`：网站用途、核心页面、关键事实、数据边界和官方来源。
- `https://ich.luomor.com/llms-full.txt`：完整数据口径、中国46项 UNESCO 项目清单及常见问题答案。
- `https://ich.luomor.com/data/china-unesco.json`：中国46项机器可读数据。
- `https://ich.luomor.com/data/world-index.json`：637条世界非遗可查询记录。
- `https://ich.luomor.com/data/national-index.json`：3610条国家级项目子项。
- `https://ich.luomor.com/data/metadata.json`：统计口径、同步时间和数据资源入口。
- 关于名录页提供可见 FAQ，正文与 `FAQPage` 结构化数据使用同一数据源。
- 三个名录页面提供 `Dataset` 结构化数据、JSON 下载地址和官方引用。
- `robots.txt` 明确允许主流 AI 搜索与问答爬虫。

单独重新生成 GEO 文件：

```bash
npm run generate:geo
```

`npm run build` 和 `npm run sync:data` 也会自动更新这些文件。GEO 文件改善机器可读性和引用依据，但不保证特定 AI 平台收录或引用。

## 更新每日一句

```bash
npm run sync:insights
```

`scripts/update-daily-insights.mjs` 会重新获取官网世界与中国 UNESCO 项目，优先使用 `src/data/curated-insights.json` 中的精选文案，其余项目从官方介绍中抽取包含历史、价值或传承意义的句子，生成 `src/data/daily-insights.json`。精选文案覆盖中国46个项目；编辑精选文案后再次运行即可更新，不影响其他名录数据。

## 同步官方数据

```bash
npm run sync:data
```

脚本位置：`scripts/sync-heritage.mjs`。同步过程：

1. 获取国家代码和 UNESCO 名录／名册；
2. 单独获取中国列入 UNESCO 名录／名册项目；
3. 获取完整国家级项目子项并校验返回条数；
4. 合并经官方公告核验、尚未进入名录接口的补录项目并自动去重；
5. 清理 HTML、规范字段、保留官方来源；
6. 生成按需加载的数据文件和轻量全局搜索索引。

输出目录：`src/data/official/`。其中 `metadata.json` 记录同步时间、来源口径和各项数量。官网更新后重新运行脚本即可更新本地数据；脚本不会绕过验证码或访问控制。

## 目录

```text
scripts/
└── sync-heritage.mjs      # 官方数据同步与规范化
src/
├── components/            # 导航、卡片、搜索、详情等
├── data/
│   ├── official/          # 同步生成的三类名录及搜索索引
│   ├── supplements/       # 已核验官方公告的临时补录数据
│   └── heritage.js        # 首页编辑精选与视觉展示内容
├── router/
├── views/
│   ├── HomeView.vue
│   ├── WorldView.vue
│   ├── ChinaView.vue      # 中国入选 UNESCO
│   ├── NationalView.vue   # 国家级代表性项目名录
│   └── AboutView.vue
├── App.vue
└── main.js
tests/browser.spec.js      # 三组名录及移动端交互测试
```

## 图片来源

首页使用编辑精选示意图和原创戏曲 SVG。官方列表中的远程图片受来源网站 Referer 防盗链限制，加载失败时自动使用本地非遗占位图，不通过第三方代理绕过限制。
