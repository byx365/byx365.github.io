# 个人主页（零成本静态站）

一套可以直接上线到 **GitHub Pages** 的个人网站：不需要服务器、不需要数据库、不需要构建工具，全程免费。

- 纯 HTML + CSS + JavaScript，没有任何外部依赖，断网也能正常显示。
- 支持深色 / 浅色模式切换，自适应手机和电脑。
- 所有内容集中在 `assets/config.js` 一个文件里，改完刷新即可。
- 包含首页、关于、项目、笔记列表、联系、示例文章页和 404 页面。

## 文件结构

```
personal-site/
├── index.html            # 首页（内容由 config.js 渲染，一般不用改）
├── 404.html              # 404 页面
├── .nojekyll             # 告诉 GitHub Pages 不要用 Jekyll 处理，必须保留
├── assets/
│   ├── config.js         # ★ 站点内容都在这里改
│   ├── theme.js          # 深色/浅色主题
│   ├── app.js            # 渲染逻辑
│   ├── style.css         # 样式
│   └── favicon.svg       # 网站图标
└── posts/
    └── first.html        # 示例文章
```

## 本地预览

直接双击 `index.html`，用浏览器打开就能看到效果。改完 `assets/config.js` 后按 F5 刷新。

## 第一步：把占位内容换成你自己的

打开 `assets/config.js`，按注释修改：

| 字段 | 含义 |
| --- | --- |
| `name` | 你的名字（导航栏、首页大标题、页脚） |
| `initials` | 没有头像图片时圆头像里显示的字 |
| `avatar` | 头像图片路径，例如 `"assets/avatar.jpg"`，留空则显示文字头像 |
| `tagline` | 一句话身份介绍 |
| `intro` | 首页自我介绍 |
| `about` | “关于我”的段落数组 |
| `skills` | 技能标签 |
| `email` / `github` | 联系方式；`github` 填个人主页地址 |
| `projects` | 项目列表：标题、描述、标签、`link`、`repo`（可留空） |
| `posts` | 文章列表：标题、日期、摘要、链接 |

同时把 `index.html` 里的示例占位文字替换（它们会被 JS 覆盖，但建议一并改掉，方便搜索引擎抓取）：
`<title>`、`meta description`、`<h1>` 里的“你的名字”。

> 想用头像图片：把图片存到 `assets/` 目录（建议正方形、200×200 左右，jpg/png 均可），再在 `config.js` 里写 `avatar: "assets/头像文件名.jpg"`。

## 第二步：发布到 GitHub Pages

### 方式 A：网页上传（不用装任何软件）

1. 注册 / 登录 [GitHub](https://github.com)。
2. 点右上角 **+ → New repository**，仓库名填 `你的用户名.github.io`（例如用户名叫 `zhangsan`，就填 `zhangsan.github.io`），勾选 **Public**，点 **Create repository**。
3. 在仓库页面点 **Add file → Upload files**，把 `personal-site` 文件夹**里面的所有文件**拖进去：
   - 选中 `index.html`、`404.html`、`.nojekyll`、`assets` 文件夹、`posts` 文件夹、`README.md` 一起拖到上传区域；
   - 注意是拖**内容**，不是拖整个 `personal-site` 文件夹。也可以先打开文件夹全选（显示隐藏文件以包含 `.nojekyll`）。
4. 下方填一句提交说明（如“首次上线”），点 **Commit changes**。
5. 打开仓库 **Settings → Pages**：
   - **Source** 选 `Deploy from a branch`；
   - **Branch** 选 `main`，目录选 `/ (root)`，点 **Save**。
6. 等 1–3 分钟，访问 `https://你的用户名.github.io`。

> `.nojekyll` 是隐藏文件，网页上传时看不到它。如果仓库里没有它也没关系，本站在 GitHub Pages 上不用 Jekyll 也能正常运行；但建议保留。用 GitHub Desktop 上传更省事。

### 方式 B：GitHub Desktop（推荐，后续更新最方便）

1. 安装 [GitHub Desktop](https://desktop.github.com/)，用 GitHub 账号登录。
2. **File → Clone repository**，选刚刚建的 `用户名.github.io` 仓库。
3. 把 `personal-site` 里的所有文件复制到克隆下来的本地目录（包括隐藏文件 `.nojekyll`）。
4. 在 GitHub Desktop 里填写提交说明，点 **Commit to main**，再点 **Push origin**。
5. 每次修改文件后重复第 4 步即可，1–2 分钟后网站自动更新。

### 方式 C：命令行（装了 Git 之后）

```bash
cd personal-site
git init
git add -A
git commit -m "init: personal site"
git branch -M main
git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
git push -u origin main
```

## 写一篇新文章

1. 复制 `posts/first.html` 为 `posts/second.html`，修改其中的标题、日期和正文。
2. 在 `assets/config.js` 的 `posts` 数组里加一项：

```js
{
  title: "我的第二篇文章",
  date: "2026-12-25",
  summary: "一句话摘要",
  link: "posts/second.html"
}
```

3. 保存后重新上传文件（或 GitHub Desktop 推送），刷新首页即可看到。

## 可选：绑定自己的域名

1. 在域名服务商处购买域名（`xyz`、`top` 等后缀一年通常只要几块到几十块）。
2. 在域名解析里添加：
   - 类型 `A`，主机记录 `@`，记录值 `185.199.108.153`；
   - 类型 `A`，主机记录 `@`，记录值 `185.199.109.153`；
   - 类型 `CNAME`，主机记录 `www`，记录值 `你的用户名.github.io`。
3. 在仓库 **Settings → Pages → Custom domain** 填你的域名并保存。
4. 等 DNS 生效（几分钟到几小时），勾选 **Enforce HTTPS**。GitHub 会自动签发 HTTPS 证书。

> 如果使用自己的域名，可以在仓库根目录新建一个名为 `CNAME`（无扩展名）的文件，里面只写一行域名，例如 `www.example.com`。

## 常见问题

- **访问显示 404**：确认仓库名是 `用户名.github.io`、仓库是 Public、分支是 `main`、目录是 `/ (root)`，刚保存需要等 1–3 分钟。
- **页面空白**：按 F12 打开控制台看报错。常见原因是 `config.js` 里漏了逗号或引号。
- **改了没生效**：强制刷新（Ctrl+F5）或等一会儿，浏览器和 CDN 有缓存。
- **GitHub Pages 国内访问慢**：可以考虑改为 Cloudflare Pages（在 Cloudflare 控制台新建 Pages 项目，直接拖拽上传这个文件夹即可，并会自动生成 `https://项目名.pages.dev`），或者使用国内云服务商配合已备案域名。
- **免费仓库是否一定公开**：GitHub 免费账号的 Pages 需要仓库为 Public。

## 后续可扩展

- 评论：Giscus、Waline、Utterances
- 统计：百度统计、Google Analytics、Cloudflare Web Analytics
- 备案：如果迁移到国内服务器或国内 CDN，需要先完成 ICP 备案。
