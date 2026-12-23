/* 动态文章页：根据 URL 的 ?slug= 从 Supabase 读取文章并渲染 Markdown */
(function () {
  var Store = window.SiteStore;
  var Markdown = window.SiteMarkdown;
  var params = new URLSearchParams(window.location.search);
  var slug = params.get("slug");

  function $(id) { return document.getElementById(id); }

  var titleNode = $("post-title");
  var metaNode = $("post-meta");
  var statusNode = $("post-status");
  var bodyNode = $("post-body");

  function setStatus(text, isError) {
    statusNode.textContent = text || "";
    statusNode.hidden = !text;
    statusNode.classList.toggle("error", !!isError);
  }

  function fail(message) {
    titleNode.textContent = "文章不存在";
    bodyNode.hidden = true;
    setStatus(message, true);
  }

  if (!slug) {
    fail("没有指定要阅读哪篇文章。");
    return;
  }

  if (!Store || !Store.isConfigured()) {
    fail("站点尚未配置 Supabase，暂时无法加载文章。");
    return;
  }

  if (!Markdown) {
    fail("Markdown 渲染器加载失败，请刷新页面重试。");
    return;
  }

  Store.getPost(slug).then(function (post) {
    if (!post) {
      fail("找不到这篇文章，可能还没有发布。");
      return;
    }
    document.title = post.title + " · 学习笔记";
    titleNode.textContent = post.title;
    metaNode.textContent = [post.date, post.category].filter(Boolean).join(" · ");
    bodyNode.innerHTML = Markdown.render(post.content);
    bodyNode.hidden = false;
    setStatus("");
  }).catch(function (err) {
    fail("读取文章失败：" + (err.message || "网络错误") + "。请稍后重试。");
  });
})();
