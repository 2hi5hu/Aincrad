# Aincrad

[English](#english) | [中文](#中文)

> Aincrad is a fork of [Atmosphere](https://github.com/realmnzn/hugo-Atmosphere) by [Mnzn](https://github.com/realmnzn), with custom modifications. Original work © 2025 Mnzn (MIT).

A dual-scene Hugo theme with a terminal aesthetic, designed around **Sword Art Online** motifs — from the floating castle **Aincrad** it takes its name, to the SAO-style boot-up overlay and signature particle effects. Switch between a bright **Sunny** scene with drifting petals and a moody **Night** scene with rising embers and fog, all rendered in real time on canvas.

---

<h2 id="english">English</h2>

### Features

**Scene system**
- Two atmospheric scenes — Sunny (light) and Night (dark) — toggled from the header
- Smooth CSS custom-property transitions, registered via `@property`
- Real-time canvas effects: drifting petals/shards (Sunny), rising particles + drifting fog (Night)
- Switchable particle presets per scene — Sunny: `sakura` / `end`; Night: `flame` / `glow` — picked from the header and persisted in `localStorage`
- Optional per-scene background images (`sunnyBgImage` / `nightBgImage`); falls back to a solid color

**Reading experience**
- Clean, typography-focused layout (~950px content width, configurable)
- Auto-generated Table of Contents with active-heading tracking
- Reading-time estimation (`wordsPerMinute`)
- Scene-aware syntax highlighting, code language badges, and copy-to-clipboard buttons
- Related posts, back-to-top, and image zoom
- Optional [Waline](https://waline.js.org/) comments

**Navigation & search**
- SPA-style page transitions (PJAX) with content + stylesheet caching
- Full-text search (`Cmd/Ctrl + K`) powered by Hugo's JSON output
- Active nav-link highlighting

**Content & encryption (front-end)**
- Whole-post lock via a `password` frontmatter field
- Partial lock via the `{{</* encrypt */>}}` shortcode
- Inline `{{</* tag */>}}` pills (8 colors, optional link / dimmed / customizable corner badge)
- `{{</* callout */>}}` highlight blocks (note / recruit / warn / contact)
- Encrypted content is excluded from the search index and RSS feed
- Note: this is client-side obfuscation, not real cryptography — see the security note below

**Pages**
- **Home** — hero profile, SAO-style intro overlay, pinned + recent posts
- **Archive** — posts grouped by year, with tag filtering and pagination
- **Tags** — tag list and per-tag post lists
- **Trajectory** — one or two timelines; a single timeline lays out flat, two timelines become a 3D flip card with a capsule switch
- **Interests** — categorized cards (games, books, music, …) from a YAML data file
- **Links** — grouped friend / resource cards from a YAML data file
- **About** — a bash terminal-style `cat` page with typewriter animation
- **404** — bash terminal-style error page

**Technical**
- Zero external runtime dependencies — system / Google fonts and native Web APIs only
- Responsive design; RSS and JSON output; Hugo Pipes for CSS/JS bundling
- Optional background music player (`musicFile`)
- Optional [Travellings](https://www.travellings.cn/) link button

### Quick Start

**Requirements:** [Hugo](https://gohugo.io/) v0.162.0+ (extended edition recommended)

```bash
# Create a new Hugo site
hugo new site my-blog
cd my-blog

# Add the theme as a submodule
git submodule add https://github.com/2hi5hu/Aincrad.git themes/Aincrad

# Use the example site as a starting point (config + sample content + assets)
cp themes/Aincrad/exampleSite/hugo.toml .
cp -r themes/Aincrad/exampleSite/content .
cp -r themes/Aincrad/exampleSite/data .
cp -r themes/Aincrad/exampleSite/static .

# Run the dev server
hugo server
```

Or clone directly:

```bash
git clone https://github.com/2hi5hu/Aincrad.git themes/Aincrad
```

The bundled `exampleSite/` is a complete working demo (the **Rudeus Greyrat** character) — browse it to see every feature in action before writing your own content.

### Configuration

The example site's `exampleSite/hugo.toml` documents every available option with inline comments — copy it and trim to taste. A minimal config:

```toml
baseURL = 'https://yoursite.com/'
locale = 'en-us'
title = "My Blog"
theme = 'Aincrad'

[taxonomies]
  tag = 'tags'

[outputs]
  home = ["HTML", "RSS", "JSON"]   # JSON is required for search
  section = ["HTML", "RSS"]

[pagination]
  pagerSize = 10

[markup]
  [markup.highlight]
    noClasses = false              # let the theme's syntax.css drive colors
    guessSyntax = true
    tabWidth = 4
  [markup.goldmark.renderer]
    unsafe = true                  # required for the encrypt / tag / callout shortcodes
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 4

[params]
  author = 'Your Name'
  description = 'A personal blog.'
  brandName = '~/blog'             # top-left nav label
  avatar = '/avatar.svg'           # placed under static/
  terminalUser = 'user@host'       # prompt shown on the About / post terminal cards
  github = 'https://github.com/yourname'

  [params.sunny]
    particlePreset = 'sakura'      # sakura | end
  [params.night]
    particlePreset = 'flame'       # flame | glow (default)

  # Interest categories — key = data category, value = display name
  [params.interestCategories]
    game = "Games"
    book = "Books"
    music = "Music"

  [[params.nav]]
    name = 'Home'
    url = '/'
  [[params.nav]]
    name = 'Trajectory'
    url = '/trajectory/'
```

### Content Structure

```
content/
├── _index.md              # Home (hero + intro overlay)
├── about.md               # type = "about"
├── friends.md             # type = "links"
├── interests.md           # type = "interests"
├── trajectory.md          # type = "trajectory"
└── posts/
    ├── _index.md          # Archive heading
    └── my-post.md         # A post
data/
├── links.yaml             # Links page data
├── interests.yaml         # Interests page data
├── timeline.yaml          # Trajectory — first timeline
└── awards.yaml            # Trajectory — optional second timeline (awards)
static/
└── avatar.svg             # Avatar / images referenced from hugo.toml
```

**Post frontmatter:**

```yaml
---
title: "Post Title"
date: 2025-01-01
draft: false
pinned: false               # show in the home/archive pinned block
tags: ["hugo", "theme"]
# password: "secret"        # lock the whole post (front-end)
---
```

### Page Guide

#### Home (`content/_index.md`)

The hero reads from `_index.md` frontmatter (falling back to `hugo.toml` params):

```yaml
---
heroName: "Your Name"
heroEyebrow: "// welcome"
bio: "A short introduction about yourself."
intro:                      # SAO-style first-load splash; enabled: false to disable
  enabled: true
  welcome: "Welcome!"
  msgLines:
    - "Link Start."
  msgSign: "— You"
  cooldownMin: 20           # minutes between replays (0 = every load)
---
```

#### Archive & Tags

Drop posts in `content/posts/`. Set `pinned: true` to feature a post in the pinned block on both the home and archive pages. Add `tags: [...]` to a post and the theme builds tag pages automatically; the archive page gets a tag filter.

#### Trajectory (`content/trajectory.md` + one or two data files)

The Trajectory page holds **one or two timelines**:

- **One timeline** — it lays out flat, with no switcher.
- **Two timelines** — they become a 3D flip card, with a capsule switch at the top to flip between them.

The front face is always your timeline (`data/timeline.yaml`). The back face is an optional second timeline; this theme specializes it as an **awards** track (`data/awards.yaml`), but structurally it's just a second timeline. Fill only `timeline.yaml` for a single flat timeline; fill both to get the flip card.

**Timeline** (`data/timeline.yaml`) — front face:

```yaml
entries:
  - date: "2025-05-01"
    type: moment            # moment | thought | (omit for a plain node)
    title: "A memorable moment"
    content: "One or two sentences."
    hidden: false           # collapsed until "Show hidden"
    tags: ["Life"]
```

**Awards** (`data/awards.yaml`) — optional back face, sorted by `time` descending:

```yaml
awards:
  - time: "2025-11"
    rank: "First Place"
    level: g                # g=gold / s=silver / b=bronze / n=special
    event: "Some Championship"
    note: "team event"      # optional
```

#### Interests (`content/interests.md` + `data/interests.yaml`)

`category` maps to `[params.interestCategories]`. Add `password` to lock a card.

```yaml
items:
  - name: "Some Game"
    category: game
    tag: "Steam"            # optional
    desc: "Why you like it."
    # password: "secret"    # lock this card (front-end)
```

#### Links (`content/friends.md` + `data/links.yaml`)

```yaml
list:
  - group: "Friends"
    items:
      - name: "Alice"
        url: "https://alice.dev"
        tag: "Dev"          # optional
        desc: "Frontend developer"
```

#### About (`content/about.md`)

A bash terminal page that "cats" your markdown with a typewriter animation. Set `type: "about"` and write normal markdown in the body:

```yaml
---
title: "about"
type: "about"
eyebrow: "// about"
terminalFile: "about.md"    # the filename shown after `cat`
---
```

The prompt user comes from `params.terminalUser`. Inside the body you can use all standard markdown plus two shortcodes:

**`tag`** — inline pill. Multiple per line:

```markdown
{{</* tag text="Go" color="cyan" */>}}
{{</* tag text="Hugo" url="https://gohugo.io/" */>}}        <!-- clickable -->
{{</* tag text="retired" dim="true" */>}}                  <!-- dimmed -->
{{</* tag text="Project" color="flame" badge="NEW" badgeStyle="green" */>}}
```

- `color`: `gold` / `flame` / `cyan` / `green` / `purple` / `blue` / `pink` / `red`
- `badge`: any text shown as a corner badge; `badgeStyle`: `orange` (default) / `green` / `red` / `gold` / `blue` / `purple` / `mute`
- `url` makes it a link; `dim="true"` renders a muted variant

**`callout`** — highlight block:

```markdown
{{</* callout type="note" title="Note" */>}}
Body markdown here.
{{</* /callout */>}}
```

- `type`: `note` (neutral) / `recruit` (dashed emphasis) / `warn` (warning) / `contact` (glowing emphasis)

### Content Encryption

Lock a whole post with a frontmatter field:

```yaml
---
title: "Secret Post"
password: "your-password"
---
```

Or lock part of a post with the shortcode:

```markdown
Public intro everyone can read.

{{</* encrypt password="your-password" */>}}
Hidden until the reader enters the password.
{{</* /encrypt */>}}
```

> **Security note:** encryption is performed entirely in the browser. The password gates rendering, but a determined visitor can recover the content from page source. Treat it as light obfuscation, not protection for sensitive data. Encrypted bodies are kept out of the search index and RSS feed.

### Theming

The palette is driven by CSS custom properties, registered with `@property` for smooth animated transitions between scenes:

| Variable     | Sunny (light) | Night (dark) | Usage                   |
|--------------|---------------|--------------|-------------------------|
| `--bg`       | `#fafbfc`     | `#06070d`    | Background              |
| `--text`     | `#0a0e14`     | `#e4e7ee`    | Primary text            |
| `--mid`      | `#6b7280`     | `#7a8499`    | Secondary text, borders |
| `--line`     | `#d8dde6`     | `#1e2330`    | Dividers, code blocks   |
| `--accent`   | `#0099b8`     | `#00d9ff`    | Links, highlights       |
| `--accent-2` | `#8b5cf6`     | `#b66dff`    | Secondary accent        |

Override accents, fonts, and widths through `[params.style]` (see `exampleSite/hugo.toml`), or override the variables in site-level CSS.

### Keyboard Shortcuts

| Key            | Action        |
|----------------|---------------|
| `Cmd/Ctrl + K` | Toggle search |
| `Escape`       | Close search  |

### Browser Support

Requires modern browsers with support for CSS `@property`, Canvas 2D, the Web Audio API, and ES6+.

### Credits

Aincrad is a fork and second-development (二开) of **[Atmosphere](https://github.com/realmnzn/hugo-Atmosphere)** by **[Mnzn](https://github.com/realmnzn)** — the original theme this one is built upon. Huge thanks to Mnzn for the original work.

The name and several UI touches (the **Aincrad** name, the SAO-style intro overlay, and the `end` / `glow` particles) are aesthetic homages to **Sword Art Online**. The theme is an independent open-source work, not affiliated with or endorsed by the SAO rights holders.

---

<h2 id="中文">中文</h2>

一个具有终端美学、围绕**刀剑神域（Sword Art Online）**元素设计的双场景 Hugo 主题 —— 名字取自那座浮空城堡 **Aincrad（艾恩葛朗特）**，并融入 SAO 风格的开场动画与标志性粒子特效。可在明亮简洁的**晴天**场景（飘落花瓣）与沉静的**夜间**场景（上升火光、飘移雾气）之间自由切换，所有视觉效果均通过 Canvas 实时渲染。

### 特性

**场景系统**
- 双大气场景 —— 晴天（亮色）与夜间（暗色），从顶栏一键切换
- 基于 CSS 自定义属性的平滑过渡，通过 `@property` 注册
- Canvas 实时特效：晴天飘落花瓣/碎片，夜间上升粒子 + 飘移雾气
- 每个场景可切换粒子预设 —— 晴天：`sakura`（樱花）/ `end`（光芒碎片）；夜间：`flame`（火焰）/ `glow`（蓝光点）—— 顶栏选择，`localStorage` 持久化
- 可选的分场景背景图（`sunnyBgImage` / `nightBgImage`），未设置时回退为纯色

**阅读体验**
- 简洁的排版优先布局（内容宽度约 950px，可配置）
- 自动生成目录，高亮当前阅读标题
- 阅读时长估算（`wordsPerMinute`）
- 随场景切换的代码高亮、代码语言徽章、一键复制按钮
- 相关文章、返回顶部、图片缩放
- 可选的 [Waline](https://waline.js.org/) 评论

**导航与搜索**
- SPA 式页面过渡（PJAX），带内容与样式表缓存
- 全文搜索（`Cmd/Ctrl + K`），基于 Hugo JSON 输出
- 导航链接自动高亮

**内容与加密（前端）**
- 整篇加密：在 frontmatter 写 `password` 字段
- 局部加密：使用 `{{</* encrypt */>}}` shortcode
- 行内 `{{</* tag */>}}` 标签 pill（8 种配色，可选链接 / 弱化 / 自定义右上角角标）
- `{{</* callout */>}}` 强调块（note / recruit / warn / contact）
- 加密内容不进入搜索索引与 RSS
- 注意：这是前端遮挡，并非真正的加密 —— 详见下方安全说明

**页面**
- **首页** —— hero 简介、SAO 风格入场动画、置顶 + 最近文章
- **归档** —— 按年份分组，支持标签筛选与分页
- **标签** —— 标签列表与按标签筛选
- **轨迹** —— 可写入一个或两个时间线：只有一个时平铺、无切换；两个时变为 3D 翻转卡，带胶囊切换按钮
- **兴趣** —— 来自 YAML 数据文件的分类卡片（游戏、书籍、音乐……）
- **友链** —— 来自 YAML 数据文件的分组卡片
- **关于** —— bash 终端 `cat` 风格页，带打字机动画
- **404** —— bash 终端风格错误页

**技术**
- 零外部运行时依赖 —— 系统 / Google 字体，仅用原生 Web API
- 响应式设计；RSS 与 JSON 输出；Hugo Pipes 打包 CSS/JS
- 可选的背景音乐播放器（`musicFile`）
- 可选的[开往](https://www.travellings.cn/)友链接力按钮

### 快速开始

**环境要求：** [Hugo](https://gohugo.io/) v0.162.0+（推荐 extended 版本）

```bash
# 创建新站点
hugo new site my-blog
cd my-blog

# 以子模块方式添加主题
git submodule add https://github.com/2hi5hu/Aincrad.git themes/Aincrad

# 以示例站点为起点（配置 + 示例内容 + 资源）
cp themes/Aincrad/exampleSite/hugo.toml .
cp -r themes/Aincrad/exampleSite/content .
cp -r themes/Aincrad/exampleSite/data .
cp -r themes/Aincrad/exampleSite/static .

# 启动开发服务器
hugo server
```

也可以直接克隆：

```bash
git clone https://github.com/2hi5hu/Aincrad.git themes/Aincrad
```

附带的 `exampleSite/` 是一个完整可运行的演示站（虚构角色 **Rudeus Greyrat**）—— 在动手写自己的内容前，先浏览它即可看到每一项功能的实际效果。

### 配置

示例站的 `exampleSite/hugo.toml` 用行内注释说明了每一个可用选项 —— 直接复制再按需删减即可。最小配置：

```toml
baseURL = 'https://yoursite.com/'
locale = 'zh-cn'
title = "我的博客"
theme = 'Aincrad'

[taxonomies]
  tag = 'tags'

[outputs]
  home = ["HTML", "RSS", "JSON"]   # 搜索功能需要 JSON 输出
  section = ["HTML", "RSS"]

[pagination]
  pagerSize = 10

[markup]
  [markup.highlight]
    noClasses = false              # 让主题的 syntax.css 接管配色
    guessSyntax = true
    tabWidth = 4
  [markup.goldmark.renderer]
    unsafe = true                  # encrypt / tag / callout shortcode 需要
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 4

[params]
  author = '你的名字'
  description = '一个个人博客。'
  brandName = '~/blog'             # 左上角导航标识
  avatar = '/avatar.svg'           # 放在 static/ 下
  terminalUser = 'user@host'       # 关于页 / 文章页终端框的提示符
  github = 'https://github.com/yourname'

  [params.sunny]
    particlePreset = 'sakura'      # sakura | end
  [params.night]
    particlePreset = 'flame'       # flame | glow（默认）

  # 兴趣分类 —— key = 数据里的 category，value = 显示名
  [params.interestCategories]
    game = "游戏"
    book = "书籍"
    music = "音乐"

  [[params.nav]]
    name = 'Home'
    url = '/'
  [[params.nav]]
    name = 'Trajectory'
    url = '/trajectory/'
```

### 内容结构

```
content/
├── _index.md              # 首页（hero + 入场动画）
├── about.md               # type = "about"
├── friends.md             # type = "links"
├── interests.md           # type = "interests"
├── trajectory.md          # type = "trajectory"
└── posts/
    ├── _index.md          # 归档页标题
    └── my-post.md         # 一篇文章
data/
├── links.yaml             # 友链页数据
├── interests.yaml         # 兴趣页数据
├── timeline.yaml          # 轨迹页 —— 第一个时间线
└── awards.yaml            # 轨迹页 —— 可选的第二个时间线（战绩）
static/
└── avatar.svg             # hugo.toml 引用的头像 / 图片
```

**文章 frontmatter：**

```yaml
---
title: "文章标题"
date: 2025-01-01
draft: false
pinned: false               # 在首页/归档置顶区显示
tags: ["hugo", "主题"]
# password: "secret"        # 整篇加密（前端）
---
```

### 各页面使用方法

#### 首页（`content/_index.md`）

hero 读取 `_index.md` 的 frontmatter（缺省则回退到 `hugo.toml` 的 params）：

```yaml
---
heroName: "你的名字"
heroEyebrow: "// welcome"
bio: "一段简短的自我介绍。"
intro:                      # SAO 风格首次加载动画；enabled: false 关闭
  enabled: true
  welcome: "Welcome!"
  msgLines:
    - "Link Start."
  msgSign: "— You"
  cooldownMin: 20           # 重播间隔（分钟），0 = 每次都播
---
```

#### 归档与标签

把文章放进 `content/posts/`。设 `pinned: true` 让文章出现在首页与归档页的置顶区。给文章加 `tags: [...]`，主题会自动生成标签页，归档页也会带上标签筛选。

#### 轨迹页（`content/trajectory.md` + 一个或两个数据文件）

轨迹页可承载**一个或两个时间线**：

- **一个时间线** —— 直接平铺，没有切换控件。
- **两个时间线** —— 变为 3D 翻转卡，顶部出现胶囊开关，点击在两面之间翻转。

正面始终是你的时间线（`data/timeline.yaml`）；背面是可选的第二个时间线，本主题把它特化为 **awards 战绩**（`data/awards.yaml`），但结构上它就是第二个时间线。只填 `timeline.yaml` 得到单个平铺时间线；两个都填则得到翻转卡。

**足迹**（`data/timeline.yaml`）—— 正面：

```yaml
entries:
  - date: "2025-05-01"
    type: moment            # moment | thought |（普通节点留空）
    title: "一个值得纪念的时刻"
    content: "一两句话。"
    hidden: false           # 默认折叠，点 "Show hidden" 展开
    tags: ["Life"]
```

**战绩**（`data/awards.yaml`）—— 可选的背面，按 `time` 降序：

```yaml
awards:
  - time: "2025-11"
    rank: "一等奖"
    level: g                # g=金 / s=银 / b=铜 / n=特殊
    event: "某某大赛"
    note: "团队赛"          # 可选
```

#### 兴趣页（`content/interests.md` + `data/interests.yaml`）

`category` 对应 `[params.interestCategories]`。加 `password` 即可锁定某张卡片。

```yaml
items:
  - name: "某款游戏"
    category: game
    tag: "Steam"            # 可选
    desc: "为什么喜欢它。"
    # password: "secret"    # 加密此卡片（前端）
```

#### 友链页（`content/friends.md` + `data/links.yaml`）

```yaml
list:
  - group: "Friends"
    items:
      - name: "Alice"
        url: "https://alice.dev"
        tag: "Dev"          # 可选
        desc: "前端开发者"
```

#### 关于页（`content/about.md`）

一个 bash 终端页，用打字机动画 `cat` 出你的 markdown。设 `type: "about"`，正文写普通 markdown：

```yaml
---
title: "about"
type: "about"
eyebrow: "// about"
terminalFile: "about.md"    # `cat` 后显示的文件名
---
```

提示符用户名来自 `params.terminalUser`。正文里除标准 markdown 外，还能用两个 shortcode：

**`tag`** —— 行内标签 pill，一行可放多个：

```markdown
{{</* tag text="Go" color="cyan" */>}}
{{</* tag text="Hugo" url="https://gohugo.io/" */>}}        <!-- 可点击 -->
{{</* tag text="退役" dim="true" */>}}                      <!-- 弱化 -->
{{</* tag text="项目" color="flame" badge="NEW" badgeStyle="green" */>}}
```

- `color`：`gold` / `flame` / `cyan` / `green` / `purple` / `blue` / `pink` / `red`
- `badge`：右上角角标文字（任意）；`badgeStyle`：`orange`（默认）/ `green` / `red` / `gold` / `blue` / `purple` / `mute`
- `url` 使其成为链接；`dim="true"` 渲染为弱化样式

**`callout`** —— 强调块：

```markdown
{{</* callout type="note" title="备注" */>}}
正文 markdown。
{{</* /callout */>}}
```

- `type`：`note`（中性）/ `recruit`（强调虚线框）/ `warn`（警示）/ `contact`（发光强调）

### 内容加密

在 frontmatter 中加密整篇文章：

```yaml
---
title: "私密文章"
password: "你的密码"
---
```

或用 shortcode 加密文章的一部分：

```markdown
所有人都能看到的公开开头。

{{</* encrypt password="你的密码" */>}}
输入密码后才显示的隐藏内容。
{{</* /encrypt */>}}
```

> **安全说明：** 加密完全在浏览器端完成。密码只是控制渲染，有心的访客仍可从页面源码还原内容。请把它当作轻度遮挡，不要用于保护敏感数据。加密正文不会进入搜索索引与 RSS。

### 主题定制

整套配色由 CSS 自定义属性驱动，通过 `@property` 注册以实现场景间的平滑动画过渡：

| 变量         | 晴天（亮色） | 夜间（暗色） | 用途           |
|--------------|--------------|--------------|----------------|
| `--bg`       | `#fafbfc`    | `#06070d`    | 背景色         |
| `--text`     | `#0a0e14`    | `#e4e7ee`    | 主要文字       |
| `--mid`      | `#6b7280`    | `#7a8499`    | 次要文字、边框 |
| `--line`     | `#d8dde6`    | `#1e2330`    | 分割线、代码块 |
| `--accent`   | `#0099b8`    | `#00d9ff`    | 链接、高亮     |
| `--accent-2` | `#8b5cf6`    | `#b66dff`    | 次级强调色     |

可通过 `[params.style]` 覆盖强调色、字体与宽度（见 `exampleSite/hugo.toml`），或在站点级 CSS 中覆盖这些变量。

### 快捷键

| 按键           | 功能     |
|----------------|----------|
| `Cmd/Ctrl + K` | 打开搜索 |
| `Escape`       | 关闭搜索 |

### 浏览器支持

需要支持 CSS `@property`、Canvas 2D、Web Audio API 和 ES6+ 的现代浏览器。

### 致谢

本主题是基于 **[Mnzn](https://github.com/realmnzn)** 的 **[Atmosphere](https://github.com/realmnzn/hugo-Atmosphere)** 主题进行的二次开发（二开）—— Atmosphere 是本主题的基石，特别感谢原作者的工作。

主题名与若干 UI 细节（**Aincrad** 之名、SAO 风格入场动画、 `end` / `glow` 粒子）是对**刀剑神域（Sword Art Online）**的美学致敬。本主题是独立的开源作品，与 SAO 版权方无任何隶属或背书关系。

---

## License

[MIT](LICENSE)

Aincrad is a derivative work based on [Atmosphere](https://github.com/realmnzn/hugo-Atmosphere) by Mnzn. The original copyright and MIT license are retained; see [LICENSE](LICENSE).

本主题采用 [MIT](LICENSE) 许可，是基于 Mnzn 的 [Atmosphere](https://github.com/realmnzn/hugo-Atmosphere) 的衍生作品（二开），保留原始版权与 MIT 许可，详见 [LICENSE](LICENSE)。
