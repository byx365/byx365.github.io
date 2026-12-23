/* 极简、无依赖的 Markdown 渲染器
   支持标题、段落、有序/无序列表、引用、代码块、行内代码、粗体、斜体、链接、图片、分隔线。
   先转义 HTML，再生成标签，因此后台内容中的原始 HTML 不会被执行。 */
(function () {
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    var value = String(url || "").trim();
    if (/^(https?:\/\/|mailto:)/i.test(value)) return value;
    if (/^(\/(?!\/)|\.{1,2}\/|#)/.test(value)) return value;
    return null;
  }

  function formatInline(source) {
    var stash = [];

    function hold(html) {
      stash.push(html);
      return "\u0000" + (stash.length - 1) + "\u0000";
    }

    var text = escapeHtml(source);

    text = text.replace(/`([^`]+)`/g, function (_, code) {
      return hold("<code>" + code + "</code>");
    });

    text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, url) {
      var safe = safeUrl(url);
      if (!safe) return alt;
      return hold('<img src="' + safe + '" alt="' + alt + '" loading="lazy">');
    });

    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      var safe = safeUrl(url);
      if (!safe) return label;
      var external = /^https?:\/\//i.test(safe);
      return hold('<a href="' + safe + '"' +
        (external ? ' target="_blank" rel="noopener"' : "") +
        ">" + label + "</a>");
    });

    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    text = text.replace(/(^|[^\w])_([^_]+)_(?=$|[^\w])/g, "$1<em>$2</em>");
    text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");

    return text.replace(/\u0000(\d+)\u0000/g, function (_, index) {
      return stash[Number(index)];
    });
  }

  function render(markdown) {
    if (!markdown) return "";
    var lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
    var output = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      if (/^\s*```/.test(line)) {
        var language = line.replace(/^\s*```/, "").trim();
        var code = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          code.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        output.push("<pre><code" +
          (language ? ' class="language-' + escapeHtml(language) + '"' : "") +
          ">" + escapeHtml(code.join("\n")) + "</code></pre>");
        continue;
      }

      if (!line.trim()) {
        i++;
        continue;
      }

      var heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        var level = heading[1].length;
        output.push("<h" + level + ">" +
          formatInline(heading[2].replace(/\s+#+\s*$/, "")) +
          "</h" + level + ">");
        i++;
        continue;
      }

      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        output.push("<hr>");
        i++;
        continue;
      }

      if (/^\s*>/.test(line)) {
        var quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        output.push("<blockquote>" + render(quote.join("\n")) + "</blockquote>");
        continue;
      }

      if (/^\s*[-*+]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push("<li>" + formatInline(lines[i].replace(/^\s*[-*+]\s+/, "")) + "</li>");
          i++;
        }
        output.push("<ul>" + items.join("") + "</ul>");
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        var orderedItems = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          orderedItems.push("<li>" + formatInline(lines[i].replace(/^\s*\d+\.\s+/, "")) + "</li>");
          i++;
        }
        output.push("<ol>" + orderedItems.join("") + "</ol>");
        continue;
      }

      var paragraph = [line];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6})\s+/.test(lines[i]) &&
        !/^\s*```/.test(lines[i]) &&
        !/^\s*>/.test(lines[i]) &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i]) &&
        !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])
      ) {
        paragraph.push(lines[i]);
        i++;
      }
      output.push("<p>" + formatInline(paragraph.join(" ")) + "</p>");
    }

    return output.join("\n");
  }

  window.SiteMarkdown = { render: render, escapeHtml: escapeHtml };
})();
