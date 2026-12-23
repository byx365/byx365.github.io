/* 后台管理：登录、站点资料、项目、文章 */
(function () {
  var Store = window.SiteStore;
  var Markdown = window.SiteMarkdown;
  var state = {
    settings: null,
    projects: [],
    posts: [],
    session: null
  };
  var messageTimer = null;

  function $(id) { return document.getElementById(id); }
  function trim(value) { return String(value == null ? "" : value).trim(); }

  function pad(value) { return String(value).padStart(2, "0"); }
  function todayString() {
    var date = new Date();
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function defaultSlug() {
    var date = new Date();
    return "post-" + date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) +
      "-" + pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds());
  }
  function splitList(value) {
    return trim(value).split(/[,，]/).map(trim).filter(Boolean);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function disable(node, value) {
    if (node) node.disabled = !!value;
  }

  function setMessage(text, kind) {
    var node = $("app-message");
    if (!node) return;
    node.textContent = text || "";
    node.className = "notice" + (kind === "error" ? " error" : kind === "success" ? " success" : "");
    if (messageTimer) clearTimeout(messageTimer);
    if (text) {
      messageTimer = setTimeout(function () {
        node.textContent = "";
        node.className = "notice";
      }, kind === "error" ? 8000 : 5000);
    }
  }

  function setLoginError(text) {
    var node = $("login-error");
    if (node) node.textContent = text || "";
  }

  function showLogin(message) {
    state.session = null;
    $("app-view").hidden = true;
    $("login-view").hidden = false;
    $("login-password").value = "";
    $("projects-list").textContent = "";
    $("posts-list-admin").textContent = "";
    $("post-preview").hidden = true;
    setLoginError(message || "");
  }

  function handleError(err) {
    if (err && err.status === 401) {
      showLogin("登录已过期，请重新登录。");
      return;
    }
    setMessage("操作失败：" + ((err && err.message) || "未知错误"), "error");
  }

  function showApp(session) {
    state.session = session;
    $("login-view").hidden = true;
    $("app-view").hidden = false;
    $("account-email").textContent = (session && session.user && session.user.email) || "";
    setLoginError("");
    return loadAll();
  }

  function loadAll() {
    setMessage("正在加载内容…");
    return Promise.all([
      Store.adminGetSettings(),
      Store.adminListProjects(),
      Store.adminListPosts()
    ]).then(function (results) {
      var settingsRows = results[0] || [];
      state.settings = (settingsRows[0] && settingsRows[0].data) || {};
      state.projects = results[1] || [];
      state.posts = results[2] || [];
      fillSettingsForm();
      renderProjects();
      renderPosts();
      setMessage("");
    }).catch(function (err) {
      if (err && err.status === 401) {
        showLogin("登录已过期，请重新登录。");
        return;
      }
      setMessage("加载内容失败：" + ((err && err.message) || "未知错误"), "error");
    });
  }

  /* ---------- 站点资料 ---------- */
  function fillSettingsForm() {
    var s = state.settings || {};
    $("setting-name").value = s.name || "";
    $("setting-initials").value = s.initials || "";
    $("setting-avatar").value = s.avatar || "";
    $("setting-github").value = s.github || "";
    $("setting-tagline").value = s.tagline || "";
    $("setting-email").value = s.email || "";
    $("setting-location").value = s.location || "";
    $("setting-contact-title").value = s.contactTitle || "";
    $("setting-contact-desc").value = s.contactDesc || "";
    $("setting-intro").value = s.intro || "";
    $("setting-about").value = Array.isArray(s.about) ? s.about.join("\n") : "";
    $("setting-skills").value = Array.isArray(s.skills) ? s.skills.join(", ") : "";
  }

  function collectSettings() {
    return {
      name: trim($("setting-name").value),
      initials: trim($("setting-initials").value),
      avatar: trim($("setting-avatar").value),
      github: trim($("setting-github").value),
      tagline: trim($("setting-tagline").value),
      email: trim($("setting-email").value),
      location: trim($("setting-location").value),
      contactTitle: trim($("setting-contact-title").value),
      contactDesc: trim($("setting-contact-desc").value),
      intro: trim($("setting-intro").value),
      about: $("setting-about").value.split(/\r?\n/).map(trim).filter(Boolean),
      skills: splitList($("setting-skills").value)
    };
  }

  /* ---------- 项目 ---------- */
  function renderProjects() {
    var list = $("projects-list");
    list.textContent = "";
    if (!state.projects.length) {
      list.appendChild(el("li", "empty-state", "还没有项目，用下面的表单添加一个。"));
      return;
    }
    state.projects.forEach(function (project) {
      var item = el("li", "admin-item");
      var main = el("div", "admin-item-main");
      var heading = el("h3", null, project.title || "未命名项目");
      if (!project.visible) heading.appendChild(el("span", "badge", "已隐藏"));
      main.appendChild(heading);

      var description = trim(project.description || "");
      if (description) main.appendChild(el("p", null, description));

      var meta = ["排序 " + (project.sort_order == null ? 0 : project.sort_order)];
      if (Array.isArray(project.tags) && project.tags.length) {
        meta.push(project.tags.join(" / "));
      }
      main.appendChild(el("p", null, meta.join(" · ")));

      var actions = el("div", "item-actions");
      var editButton = el("button", "btn btn-ghost btn-small", "编辑");
      editButton.type = "button";
      editButton.addEventListener("click", function () { editProject(project); });

      var deleteButton = el("button", "btn btn-danger btn-small", "删除");
      deleteButton.type = "button";
      deleteButton.addEventListener("click", function () { deleteProject(project, deleteButton); });

      actions.appendChild(editButton);
      actions.appendChild(deleteButton);
      item.appendChild(main);
      item.appendChild(actions);
      list.appendChild(item);
    });
  }

  function editProject(project) {
    $("project-id").value = project.id;
    $("project-title").value = project.title || "";
    $("project-description").value = project.description || "";
    $("project-tags").value = Array.isArray(project.tags) ? project.tags.join(", ") : "";
    $("project-link").value = project.link || "";
    $("project-repo").value = project.repo || "";
    $("project-sort").value = project.sort_order == null ? 0 : project.sort_order;
    $("project-visible").checked = !!project.visible;
    $("project-form-title").textContent = "编辑项目";
    $("project-submit").textContent = "保存项目修改";
    scrollToForm($("project-form"));
  }

  function resetProjectForm() {
    $("project-id").value = "";
    $("project-title").value = "";
    $("project-description").value = "";
    $("project-tags").value = "";
    $("project-link").value = "";
    $("project-repo").value = "";
    $("project-sort").value = 0;
    $("project-visible").checked = true;
    $("project-form-title").textContent = "添加项目";
    $("project-submit").textContent = "添加项目";
  }

  function refreshProjects() {
    return Store.adminListProjects().then(function (rows) {
      state.projects = rows || [];
      renderProjects();
    });
  }

  function deleteProject(project, button) {
    if (!window.confirm("确定删除项目「" + (project.title || "未命名项目") + "」吗？")) return;
    disable(button, true);
    Store.adminDeleteProject(project.id).then(function () {
      return refreshProjects();
    }).then(function () {
      setMessage("项目已删除。", "success");
    }).catch(handleError).then(function () {
      disable(button, false);
    });
  }

  /* ---------- 文章 ---------- */
  function renderPosts() {
    var list = $("posts-list-admin");
    list.textContent = "";
    if (!state.posts.length) {
      list.appendChild(el("li", "empty-state", "还没有文章，用下面的表单写一篇。"));
      return;
    }
    state.posts.forEach(function (post) {
      var item = el("li", "admin-item");
      var main = el("div", "admin-item-main");
      var heading = el("h3", null, post.title || "无标题");
      heading.appendChild(el("span", "badge", post.published ? "已发布" : "草稿"));
      main.appendChild(heading);

      var meta = [
        post.date ? String(post.date).slice(0, 10) : "",
        post.category || "",
        "slug: " + (post.slug || "")
      ].filter(Boolean).join(" · ");
      main.appendChild(el("p", null, meta));
      if (post.summary) main.appendChild(el("p", null, post.summary));

      var actions = el("div", "item-actions");
      var editButton = el("button", "btn btn-ghost btn-small", "编辑");
      editButton.type = "button";
      editButton.addEventListener("click", function () { editPost(post); });
      actions.appendChild(editButton);

      if (post.published) {
        var view = el("a", "btn btn-ghost btn-small", "查看");
        view.href = "post.html?slug=" + encodeURIComponent(post.slug || "");
        view.target = "_blank";
        view.rel = "noopener";
        actions.appendChild(view);
      }

      var deleteButton = el("button", "btn btn-danger btn-small", "删除");
      deleteButton.type = "button";
      deleteButton.addEventListener("click", function () { deletePost(post, deleteButton); });
      actions.appendChild(deleteButton);

      item.appendChild(main);
      item.appendChild(actions);
      list.appendChild(item);
    });
  }

  function editPost(post) {
    $("post-id").value = post.id;
    $("post-title").value = post.title || "";
    $("post-slug").value = post.slug || "";
    $("post-date").value = post.date ? String(post.date).slice(0, 10) : todayString();
    $("post-category").value = post.category || "";
    $("post-summary").value = post.summary || "";
    $("post-content").value = post.content || "";
    $("post-published").checked = !!post.published;
    $("post-form-title").textContent = "编辑文章";
    $("post-submit").textContent = "保存文章修改";
    $("post-preview").hidden = true;
    $("post-preview").textContent = "";
    scrollToForm($("post-form"));
  }

  function resetPostForm() {
    $("post-id").value = "";
    $("post-title").value = "";
    $("post-slug").value = "";
    $("post-date").value = todayString();
    $("post-category").value = "学习笔记";
    $("post-summary").value = "";
    $("post-content").value = "";
    $("post-published").checked = true;
    $("post-form-title").textContent = "写文章";
    $("post-submit").textContent = "发布文章";
    $("post-preview").hidden = true;
    $("post-preview").textContent = "";
  }

  function refreshPosts() {
    return Store.adminListPosts().then(function (rows) {
      state.posts = rows || [];
      renderPosts();
    });
  }

  function renderPreview() {
    var box = $("post-preview");
    if (!Markdown) {
      box.textContent = "Markdown 渲染器未加载，请刷新页面重试。";
      box.hidden = false;
      return;
    }
    box.innerHTML = Markdown.render($("post-content").value);
    if (!box.innerHTML) box.innerHTML = "<p>（正文为空）</p>";
    box.hidden = false;
  }

  function deletePost(post, button) {
    if (!window.confirm("确定删除文章「" + (post.title || "无标题") + "」吗？")) return;
    disable(button, true);
    Store.adminDeletePost(post.id).then(function () {
      return refreshPosts();
    }).then(function () {
      setMessage("文章已删除。", "success");
    }).catch(handleError).then(function () {
      disable(button, false);
    });
  }

  function scrollToForm(form) {
    if (form && form.scrollIntoView) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- 标签页与表单绑定 ---------- */
  function bindTabs() {
    var buttons = document.querySelectorAll(".tab-btn");
    var panels = document.querySelectorAll(".admin-panel");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var tab = button.getAttribute("data-tab");
        buttons.forEach(function (other) {
          var active = other === button;
          other.classList.toggle("active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-panel") !== tab;
        });
      });
    });
  }

  function init() {
    if (!Store) {
      setLoginError("脚本加载失败，请刷新页面重试。");
      disable($("login-btn"), true);
      return;
    }
    if (!Store.isConfigured()) {
      setLoginError("Supabase 尚未配置，请检查 assets/supabase-config.js。");
      disable($("login-btn"), true);
      return;
    }

    bindTabs();
    resetProjectForm();
    resetPostForm();

    Store.ensureSession().then(function (session) {
      if (session) return showApp(session);
      showLogin("");
    }).catch(function () {
      showLogin("");
    });
  }

  $("login-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var email = trim($("login-email").value);
    var password = $("login-password").value;
    if (!email || !password) {
      setLoginError("请填写邮箱和密码。");
      return;
    }
    var button = $("login-btn");
    disable(button, true);
    setLoginError("");
    Store.signIn(email, password).then(function (session) {
      $("login-password").value = "";
      return showApp(session);
    }).catch(function (err) {
      var message = (err && err.message) || "未知错误";
      if (/invalid/i.test(message)) message = "邮箱或密码不正确。";
      setLoginError("登录失败：" + message);
    }).then(function () {
      disable(button, false);
    });
  });

  $("logout-btn").addEventListener("click", function () {
    Store.signOut().then(function () {
      showLogin("");
    });
  });

  $("settings-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var data = collectSettings();
    if (!data.name) {
      setMessage("名字不能为空。", "error");
      return;
    }
    var button = $("settings-submit");
    disable(button, true);
    setMessage("正在保存站点资料…");
    Store.adminSaveSettings(data).then(function () {
      state.settings = data;
      setMessage("站点资料已保存，刷新前台即可看到更新。", "success");
    }).catch(handleError).then(function () {
      disable(button, false);
    });
  });

  $("project-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var id = trim($("project-id").value);
    var payload = {
      title: trim($("project-title").value),
      description: trim($("project-description").value),
      tags: splitList($("project-tags").value),
      link: trim($("project-link").value),
      repo: trim($("project-repo").value),
      sort_order: Number($("project-sort").value) || 0,
      visible: $("project-visible").checked
    };
    if (!payload.title) {
      setMessage("项目标题不能为空。", "error");
      return;
    }
    var button = $("project-submit");
    disable(button, true);
    setMessage(id ? "正在保存项目修改…" : "正在添加项目…");
    var action = id
      ? Store.adminUpdateProject(id, payload)
      : Store.adminCreateProject(payload);
    action.then(function () {
      return refreshProjects();
    }).then(function () {
      resetProjectForm();
      setMessage(id ? "项目已更新。" : "项目已添加。", "success");
    }).catch(handleError).then(function () {
      disable(button, false);
    });
  });

  $("project-reset").addEventListener("click", function () {
    resetProjectForm();
    setMessage("");
  });

  $("post-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var id = trim($("post-id").value);
    var title = trim($("post-title").value);
    var slug = trim($("post-slug").value);
    if (!title) {
      setMessage("文章标题不能为空。", "error");
      return;
    }
    if (!slug) slug = defaultSlug();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setMessage("slug 只能使用小写字母、数字和连字符，例如 my-first-post。", "error");
      return;
    }
    var payload = {
      title: title,
      slug: slug,
      date: $("post-date").value || todayString(),
      category: trim($("post-category").value) || "学习笔记",
      summary: trim($("post-summary").value),
      content: $("post-content").value,
      published: $("post-published").checked
    };
    var button = $("post-submit");
    disable(button, true);
    setMessage(payload.published ? "正在发布文章…" : "正在保存草稿…");
    var action = id
      ? Store.adminUpdatePost(id, payload)
      : Store.adminCreatePost(payload);
    action.then(function () {
      return refreshPosts();
    }).then(function () {
      resetPostForm();
      var success = payload.published
        ? (id ? "文章已更新。" : "文章已发布。")
        : (id ? "草稿已更新。" : "草稿已保存。");
      setMessage(success, "success");
    }).catch(handleError).then(function () {
      disable(button, false);
    });
  });

  $("post-reset").addEventListener("click", function () {
    resetPostForm();
    setMessage("");
  });

  $("post-preview-btn").addEventListener("click", function () {
    var box = $("post-preview");
    if (box.hidden) {
      renderPreview();
    } else {
      box.hidden = true;
    }
  });

  $("post-content").addEventListener("input", function () {
    if (!$("post-preview").hidden) renderPreview();
  });

  init();
})();
