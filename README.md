# 个人主页（GitHub Pages + Supabase 动态站）

一个零成本托管、可以在后台更新内容的个人主页。页面由纯 HTML / CSS / JavaScript 构成，部署在 GitHub Pages；站点资料、项目和文章存储在 Supabase，登录 `admin.html` 后可以直接增删改，不需要每次改内容都重新上传文件。

## 功能

- **GitHub Pages 免费托管**：纯静态前端，无框架、无构建步骤。
- **后台管理**：登录后编辑站点资料、项目和文章。
- **Markdown 文章**：支持标题、列表、引用、代码块、粗体/斜体、链接、图片等常用语法。
- **已有内容的回退显示**：`assets/config.js` 保留一份基础内容，Supabase 请求失败时首页仍能打开。
- 深色 / 浅色主题，默认跟随系统，可手动切换。
- 响应式布局，适配手机访问。
- 动态文章地址：`post.html?slug=文章别名`。

## 文件结构

```text
.
├─ index.html              首页（优先读取 Supabase 内容，失败时用 config.js 回退）
├─ post.html               动态文章页（?slug=文章别名）
├─ admin.html              后台管理入口
├─ 404.html                自定义 404 页面
├─ .nojekyll               告诉 GitHub Pages 不要用 Jekyll 处理
├─ supabase-schema.sql     数据库表、RLS 权限、初始数据
├─ assets/
│  ├─ config.js            离线 / 回退内容，也是站点资料的默认值
│  ├─ supabase-config.js   Supabase URL 与 publishable key（可公开）
│  ├─ store.js             公共内容查询、登录、后台增删改
│  ├─ markdown.js          轻量 Markdown 渲染器
│  ├─ app.js               首页渲染
│  ├─ post.js              文章页渲染
│  ├─ admin.js             后台逻辑
│  ├─ theme.js             主题切换
│  ├─ style.css            全站样式
│  └─ favicon.svg
├─ posts/first.html        旧版静态文章链接的跳转页，指向动态文章
└─ README.md
```

## 第一次配置 Supabase

1. 在 [Supabase](https://supabase.com/) 创建一个项目（免费套餐足够使用）。
2. 打开 Supabase 控制台的 **SQL Editor**，把 `supabase-schema.sql` 的内容完整执行一次。它会创建 `admins`、`site_settings`、`projects`、`posts` 四张表，设置行级安全（RLS），并写入示例内容。
3. 在 **Authentication → Users** 里创建管理员邮箱账号，建议勾选自动确认邮箱。然后把该账号加入管理员表，在 SQL Editor 执行：

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = '你的管理员邮箱'
   on conflict (user_id) do nothing;
   ```

   只有 `admins` 表里的登录用户才能写入内容。不要把这个表开放给匿名读取。
4. 在 **Project Settings → API Keys** 找到 Project URL 和 publishable key，打开 `assets/supabase-config.js` 填入：

   ```js
   window.SUPABASE_CONFIG = {
     url: 'https://你的项目编号.supabase.co',
     anonKey: 'sb_publishable_你的key'
   };
   ```

   这里只放 **publishable / anon key**。它本来就是给浏览器使用的公开 key，真正的写权限由 RLS 和管理员身份控制。**不要把 service_role key、数据库密码写进任何前端文件或公开仓库。**

5. 打开 `admin.html`，用第 3 步创建的邮箱和密码登录，就可以在后台修改站点资料、项目和文章了。

> `assets/config.js` 是回退内容，只在 Supabase 请求失败或还没配置时用于首屏显示；正常配置后，页面内容以 Supabase 为准。

## 部署到 GitHub Pages

1. 新建一个公开仓库，仓库名使用 `用户名.github.io`。
2. 把本站所有文件（包括 `assets/`、`posts/` 文件夹）上传到仓库根目录。
3. 打开仓库的 **Settings → Pages**：
   - Source 选 `Deploy from a branch`
   - Branch 选 `main`、目录选 `/ (root)`
   - 点击 Save
4. 等待 1–3 分钟，访问 `https://用户名.github.io` 即可。仓库里的 `.nojekyll` 会让 GitHub Pages 直接按静态文件发布。

以后修改了文件，重新上传到仓库，等一两分钟就会自动更新。如果使用 custom domain，可在 Pages 设置里填写域名并添加 CNAME。

## 后台使用

打开 `admin.html` 登录后有三个标签页：

- **站点资料**：名称、头像、简介、关于、技能列表、邮箱、GitHub 地址、联系区文案等。修改后点击保存。
- **项目**：添加项目标题、描述、标签、链接、源码地址、排序和是否显示。可以新建、编辑、删除。
- **文章**：填写标题、别名（slug）、日期、分类、摘要、正文和是否发布。可以先点“预览”查看 Markdown 渲染效果，再保存。
  - 文章别称只使用小写字母、数字和连字符，例如 `my-first-post`；留空会自动生成。
  - 取消“发布”后，文章会从公开首页和文章页消失，但仍可在后台看到。

## 数据与安全说明

- `assets/supabase-config.js` 里的 publishable key 是浏览器端公开信息，不是数据库密码；真正防止误写入的是 RLS 和管理员校验。
- 数据库权限：`site_settings` 公开读取；`projects` 只公开 `visible = true`；`posts` 只公开 `published = true`；`admins` 不公开读取；所有写操作仅限 `admins` 表里的已登录用户。
- 本机保存的数据库密码、管理员密码、service_role key 等敏感文件不要放进本站目录，也不要上传到 GitHub。部署时只需上传上面的站点文件。
- 文章 Markdown 会先转义 HTML，再解析有限语法；直接写 `<script>` 或任意 HTML 不会执行。

## 常见问题

- **后台登录失败**：检查邮箱是否确认、密码是否正确、该用户是否已加入 `admins` 表。
- **首页没有显示最新内容**：确认 `assets/supabase-config.js` 的 URL 和 key 正确，检查浏览器控制台是否有请求或 RLS 错误。
- **GitHub Pages 404**：确认仓库 `main` 分支、Pages 的 `/ (root)` 设置，并等待构建完成；保留 `.nojekyll`。
- **旧文章链接**：`posts/first.html` 保留用于兼容旧链接；新文章统一使用 `post.html?slug=...`。
