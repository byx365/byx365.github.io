/* ============================================================
   站点内容配置：想改名字、简介、项目、文章，只需要改这个文件。
   改完保存 → 刷新浏览器即可看到效果。
   以 // 开头的是注释，不会被显示。
   ============================================================ */
window.SITE_CONFIG = {
  // 显示在导航栏、标题和页脚的名字
  name: "你的名字",

  // 头像里显示的文字（没有上传头像图片时使用），一般用姓名最后一个字或首字母
  initials: "名",

  // 头像图片路径。例如把头像放到 assets/avatar.jpg，这里就写 "assets/avatar.jpg"。
  // 留空 "" 则显示上面的文字头像。
  avatar: "",

  // 一句话介绍自己的身份
  tagline: "学生 / 开发者 / 记录者",

  // 首页大字下面的一段自我介绍
  intro: "欢迎来到我的个人主页。我在这里记录学习笔记、项目作品和一些想法。",

  // “关于我”区域的段落，可以写多段，每段用双引号包起来、逗号分隔
  about: [
    "你好，我是「你的名字」。这里可以写你的专业、兴趣、正在学习的方向，以及你想通过这个网站分享什么。",
    "这个网站是用纯 HTML、CSS 和 JavaScript 搭建的静态站点，免费托管在 GitHub Pages 上，不需要服务器，也不需要数据库。"
  ],

  // 技能标签
  skills: ["HTML", "CSS", "JavaScript", "Python", "Git", "Linux"],

  // 联系方式
  email: "you@example.com",
  github: "https://github.com/your-username",
  location: "中国",

  // 联系区域的文案
  contactTitle: "想聊聊？欢迎联系我",
  contactDesc: "可以通过邮件或 GitHub 找到我，欢迎交流学习，也欢迎指出网站的问题。",

  // 项目列表：每个项目的链接可以留空 ""，留空则不会显示对应按钮
  projects: [
    {
      title: "个人主页",
      desc: "就是你现在看到的这个网站：零成本、纯静态、支持深色模式和手机访问。",
      tags: ["HTML", "CSS", "JavaScript"],
      link: "https://your-username.github.io",
      repo: "https://github.com/your-username/your-username.github.io"
    },
    {
      title: "项目二",
      desc: "在这里写上你的项目简介：它解决了什么问题、你用了哪些技术、有什么成果。",
      tags: ["Python", "数据处理"],
      link: "",
      repo: ""
    },
    {
      title: "项目三",
      desc: "再写一个项目。如果是课程作业、小工具或练习作品，都可以放上来。",
      tags: ["学习笔记"],
      link: "",
      repo: ""
    }
  ],

  // 文章列表：每篇文章的 link 指向 posts/ 目录下的网页文件
  posts: [
    {
      title: "这个网站是怎么搭起来的",
      date: "2026-12-24",
      summary: "从零开始，用 GitHub Pages 免费上线一个属于自己的个人网站。",
      link: "posts/first.html"
    }
  ]
};
