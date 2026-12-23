/* 把 config.js 里的内容渲染到页面上（不需要手动改 HTML） */
(function () {
  var cfg = window.SITE_CONFIG || {};

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function setText(id, text) {
    var node = $(id);
    if (node) node.textContent = text || "";
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  // ---------- 基础信息 ----------
  document.title = cfg.name ? cfg.name + " · 个人主页" : "个人主页";
  setText("brand-name", cfg.name || "我的主页");
  setText("hero-name", cfg.name || "");
  setText("hero-tagline", cfg.tagline || "");
  setText("hero-intro", cfg.intro || "");
  setText("footer-name", cfg.name || "");
  setText("contact-title", cfg.contactTitle || "想聊聊？欢迎联系我");
  setText("contact-desc", cfg.contactDesc || "");
  setText("year", String(new Date().getFullYear()));

  // 首页 GitHub 按钮
  var heroGithub = $("hero-github");
  if (heroGithub) {
    if (cfg.github) heroGithub.href = cfg.github;
    else heroGithub.remove();
  }

  // 头像
  var avatarInner = $("avatar-inner");
  if (avatarInner) {
    if (cfg.avatar) {
      var img = document.createElement("img");
      img.src = cfg.avatar;
      img.alt = (cfg.name || "头像") + "的头像";
      avatarInner.textContent = "";
      avatarInner.appendChild(img);
    } else {
      avatarInner.textContent = cfg.initials || (cfg.name || "我").slice(0, 1);
    }
  }

  // ---------- 关于我 ----------
  var aboutText = $("about-text");
  if (aboutText) {
    var paras = Array.isArray(cfg.about) && cfg.about.length ? cfg.about : ["在这里写一段关于你的介绍。"];
    paras.forEach(function (text) { aboutText.appendChild(el("p", null, text)); });
  }

  var skillList = $("skill-list");
  if (skillList) {
    (cfg.skills || []).forEach(function (skill) {
      skillList.appendChild(el("li", "skill", skill));
    });
  }

  // ---------- 项目 ----------
  var projectsGrid = $("projects-grid");
  if (projectsGrid) {
    var projects = cfg.projects || [];
    if (!projects.length) {
      projectsGrid.appendChild(el("p", "empty-state", "项目正在整理中，敬请期待。"));
    }
    projects.forEach(function (p) {
      var card = el("article", "card reveal");
      card.appendChild(el("h3", null, p.title || "未命名项目"));
      card.appendChild(el("p", "card-desc", p.desc || ""));

      if (Array.isArray(p.tags) && p.tags.length) {
        var tags = el("div", "tags");
        p.tags.forEach(function (t) { tags.appendChild(el("span", "tag", t)); });
        card.appendChild(tags);
      }

      var links = el("div", "card-links");
      if (p.link) {
        var view = el("a", null, "查看项目 ↗");
        view.href = p.link;
        if (isExternal(p.link)) { view.target = "_blank"; view.rel = "noopener"; }
        links.appendChild(view);
      }
      if (p.repo) {
        var repo = el("a", null, "源码 ↗");
        repo.href = p.repo;
        repo.target = "_blank";
        repo.rel = "noopener";
        links.appendChild(repo);
      }
      if (!p.link && !p.repo) {
        links.appendChild(el("span", "card-status", "整理中…"));
      }
      card.appendChild(links);
      projectsGrid.appendChild(card);
    });
  }

  // ---------- 文章 ----------
  var postsList = $("posts-list");
  if (postsList) {
    var posts = cfg.posts || [];
    if (!posts.length) {
      postsList.appendChild(el("li", "empty-state", "还没有文章，正在写第一篇……"));
    }
    posts.forEach(function (post) {
      var item = el("li", "post-item reveal");
      var date = el("span", "post-date", post.date || "");
      var info = el("div", "post-info");
      var title = el("h3");
      var a = el("a", null, post.title || "无标题");
      a.href = post.link || "#";
      title.appendChild(a);
      info.appendChild(title);
      if (post.summary) info.appendChild(el("p", null, post.summary));
      item.appendChild(date);
      item.appendChild(info);
      postsList.appendChild(item);
    });
  }

  // ---------- 联系按钮 ----------
  var contactActions = $("contact-actions");
  if (contactActions) {
    if (cfg.email) {
      var mail = el("a", "btn btn-primary", "发邮件给我 ✉");
      mail.href = "mailto:" + cfg.email;
      contactActions.appendChild(mail);
    }
    if (cfg.github) {
      var gh = el("a", "btn btn-ghost", "GitHub 主页 ↗");
      gh.href = cfg.github;
      gh.target = "_blank";
      gh.rel = "noopener";
      contactActions.appendChild(gh);
    }
    if (!cfg.email && !cfg.github) {
      contactActions.appendChild(el("p", "empty-state", "在 config.js 里填写邮箱或 GitHub 后，这里会出现联系按钮。"));
    }
  }

  // ---------- 滚动出现动画 ----------
  var revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) { item.classList.add("visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { observer.observe(item); });
  }
})();
