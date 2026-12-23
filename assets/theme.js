/* 主题（深色 / 浅色）切换：尽早执行，避免页面闪烁 */
(function () {
  var KEY = "site-theme";
  var theme = "light";
  try {
    var saved = localStorage.getItem(KEY);
    theme = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", theme);

  function syncButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = dark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncButton();
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      syncButton();
    });
  });
})();
