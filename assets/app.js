/* 首页渲染：优先从 Supabase 读取内容，读取失败时使用 config.js 的静态回退内容 */
(function () {
  var fallback = window.SITE_CONFIG || {};
  var state = {
    cfg: null,
    projects: [],
    posts: []
  };
  var revealObserver = null;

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
    return /^https?:\/\//i.test(url || "");
  }

  function valueOr(obj, key, fallbackValue) {
    if (obj && Object.prototype.hasOwnProperty.call(obj, key) &&
        obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
    return fallbackValue;
  }

  function normalizeSettings(settings) {
    var source = settings || {};
    return {
      name: valueOr(source, "name", fallback.name || "我的主页") || fallback.name || "我的主页",
      initials: valueOr(source, "initials", fallback.initials || ""),
      avatar: valueOr(source, "avatar", fallback.avatar || ""),
      tagline: valueOr(source, "tagline", fallback.tagline || ""),
      intro: valueOr(source, "intro", fallback.intro || ""),
      about: Array.isArray(source.about) ? source.about : (fallback.about || []),
      skills: Array.isArray(source.skills) ? source.skills : (fallback.skills || []),
      email: valueOr(source, "email", fallback.email || ""),
      github: valueOr(source, "github", fallback.github || ""),
      location: valueOr(source, "location", fallback.location || ""),
      contactTitle: valueOr(source, "contactTitle", fallback.contactTitle || "想聊聊？欢迎联系我"),
      contactDesc: valueOr(source, "contactDesc", fallback.contactDesc || "")
    };
  }

  function normalizeProjects(list) {
    return (list || []).map(function (item) {
      return {
        title: item.title || "未命名项目",
        desc: item.desc !== undefined && item.desc !== null
          ? item.desc
          : (item.description || ""),
        tags: Array.isArray(item.tags) ? item.tags : [],
        link: item.link || "",
        repo: item.repo || ""
      };
    });
  }

  function normalizePosts(list) {
    return (list || []).map(function (item) {
      return {
        title: item.title || "无标题",
        date: item.date || "",
        category: item.category || "",
        summary: item.summary || "",
        link: item.link ||
          (item.slug ? "post.html?slug=" + encodeURIComponent(item.slug) : "#")
      };
    });
  }

  function observeReveals() {
    var items = document.querySelectorAll(".reveal:not(.visible)");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) { item.classList.add("visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
    }
    items.forEach(function (item) { revealObserver.observe(item); });
  }

  function render() {
    var cfg = state.cfg;

    document.title = cfg.name ? cfg.name + " · 个人主页" : "个人主页";
    var metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && cfg.intro) metaDescription.setAttribute("content", cfg.intro);

    setText("brand-name", cfg.name || "我的主页");
    setText("hero-name", cfg.name || "");
    setText("hero-tagline", cfg.tagline || "");
    setText("hero-intro", cfg.intro || "");
    setText("footer-name", cfg.name || "");
    setText("contact-title", cfg.contactTitle || "");
    setText("contact-desc", cfg.contactDesc || "");
    setText("year", String(new Date().getFullYear()));

    var heroGithub = $("hero-github");
    if (heroGithub) {
      heroGithub.hidden = !cfg.github;
      if (cfg.github) heroGithub.href = cfg.github;
    }

    var avatarInner = $("avatar-inner");
    if (avatarInner) {
      avatarInner.textContent = "";
      if (cfg.avatar) {
        var img = document.createElement("img");
        img.src = cfg.avatar;
        img.alt = (cfg.name || "头像") + "的头像";
        img.addEventListener("error", function () {
          avatarInner.textContent = cfg.initials || (cfg.name || "我").slice(0, 1);
        });
        avatarInner.appendChild(img);
      } else {
        avatarInner.textContent = cfg.initials || (cfg.name || "我").slice(0, 1);
      }
    }

    var aboutText = $("about-text");
    if (aboutText) {
      aboutText.textContent = "";
      var paragraphs = Array.isArray(cfg.about) && cfg.about.length
        ? cfg.about
        : ["在这里写一段关于你的介绍。"];
      paragraphs.forEach(function (text) {
        aboutText.appendChild(el("p", null, text));
      });
    }

    var skillList = $("skill-list");
    if (skillList) {
      skillList.textContent = "";
      (cfg.skills || []).forEach(function (skill) {
        skillList.appendChild(el("li", "skill", skill));
      });
    }

    var projectsGrid = $("projects-grid");
    if (projectsGrid) {
      projectsGrid.textContent = "";
      if (!state.projects.length) {
        projectsGrid.appendChild(el("p", "empty-state", "项目正在整理中，敬请期待。"));
      }
      state.projects.forEach(function (project) {
        var card = el("article", "card reveal");
        card.appendChild(el("h3", null, project.title || "未命名项目"));
        card.appendChild(el("p", "card-desc", project.desc || ""));

        if (Array.isArray(project.tags) && project.tags.length) {
          var tags = el("div", "tags");
          project.tags.forEach(function (tag) {
            tags.appendChild(el("span", "tag", tag));
          });
          card.appendChild(tags);
        }

        var links = el("div", "card-links");
        if (project.link) {
          var view = el("a", null, "查看项目 ↗");
          view.href = project.link;
          if (isExternal(project.link)) {
            view.target = "_blank";
            view.rel = "noopener";
          }
          links.appendChild(view);
        }
        if (project.repo) {
          var repo = el("a", null, "源码 ↗");
          repo.href = project.repo;
          repo.target = "_blank";
          repo.rel = "noopener";
          links.appendChild(repo);
        }
        if (!project.link && !project.repo) {
          links.appendChild(el("span", "card-status", "整理中…"));
        }
        card.appendChild(links);
        projectsGrid.appendChild(card);
      });
    }

    var postsList = $("posts-list");
    if (postsList) {
      postsList.textContent = "";
      if (!state.posts.length) {
        postsList.appendChild(el("li", "empty-state", "还没有文章，正在写第一篇……"));
      }
      state.posts.forEach(function (post) {
        var item = el("li", "post-item reveal");
        var meta = [post.date, post.category].filter(Boolean).join(" · ");
        var date = el("span", "post-date", meta);
        var info = el("div", "post-info");
        var title = el("h3");
        var link = el("a", null, post.title || "无标题");
        link.href = post.link || "#";
        title.appendChild(link);
        info.appendChild(title);
        if (post.summary) info.appendChild(el("p", null, post.summary));
        item.appendChild(date);
        item.appendChild(info);
        postsList.appendChild(item);
      });
    }

    var contactActions = $("contact-actions");
    if (contactActions) {
      contactActions.textContent = "";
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
        contactActions.appendChild(el("p", "empty-state", "登录后台填写邮箱或 GitHub 后，这里会出现联系按钮。"));
      }
    }

    observeReveals();
  }

  state.cfg = normalizeSettings(null);
  state.projects = normalizeProjects(fallback.projects || []);
  state.posts = normalizePosts(fallback.posts || []);
  render();

  if (window.SiteStore && window.SiteStore.isConfigured()) {
    window.SiteStore.getPublicContent().then(function (data) {
      if (data.settings) state.cfg = normalizeSettings(data.settings);
      if (Array.isArray(data.projects)) state.projects = normalizeProjects(data.projects);
      if (Array.isArray(data.posts)) state.posts = normalizePosts(data.posts);
      render();
    }).catch(function (err) {
      if (window.console && console.warn) {
        console.warn("[site] 读取 Supabase 内容失败，使用 config.js 回退内容：", err && err.message ? err.message : err);
      }
    });
  }
})();
