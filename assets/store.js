/* Supabase REST / Auth 轻量封装（不依赖第三方库）
   公开内容用 publishable key 读取；
   后台写操作使用登录后的 access token，由数据库 RLS 校验管理员身份。 */
(function () {
  var cfg = window.SUPABASE_CONFIG || {};
  var BASE = String(cfg.url || "").replace(/\/+$/, "");
  var KEY = cfg.anonKey || "";
  var configured = /^https?:\/\//i.test(BASE) && !!KEY && KEY.indexOf("YOUR_") !== 0;
  var SESSION_KEY = "byx365-site-admin-session";

  function makeError(message, status, data) {
    var err = new Error(message);
    if (status) err.status = status;
    if (data) err.data = data;
    return err;
  }

  function parseError(res, text) {
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    var message = (data && (data.message || data.error_description || data.error || data.msg)) ||
      ("请求失败（HTTP " + res.status + "）");
    return makeError(message, res.status, data);
  }

  function fetchJson(path, opts, token) {
    opts = opts || {};
    var headers = { apikey: KEY, Accept: "application/json" };
    var hasBody = opts.body !== undefined && opts.body !== null;
    if (hasBody) headers["Content-Type"] = "application/json";
    if (opts.headers) {
      Object.keys(opts.headers).forEach(function (name) {
        headers[name] = opts.headers[name];
      });
    }
    if (token) headers.Authorization = "Bearer " + token;

    return fetch(BASE + path, {
      method: opts.method || "GET",
      headers: headers,
      body: hasBody ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) throw parseError(res, text);
        if (!text) return null;
        try { return JSON.parse(text); } catch (e) { return text; }
      });
    });
  }

  function request(path, opts, token) {
    if (!configured) return Promise.reject(makeError("Supabase 尚未配置"));
    return fetchJson(path, opts, token).catch(function (err) {
      if (err && !err.status) throw makeError("网络连接失败，请检查网络后重试");
      throw err;
    });
  }

  /* ---------- 公开读取 ---------- */
  function getPublicContent() {
    return Promise.all([
      request("/rest/v1/site_settings?select=data&id=eq.1&limit=1"),
      request("/rest/v1/projects?select=id,title,description,tags,link,repo&visible=eq.true&order=sort_order.asc,id.asc"),
      request("/rest/v1/posts?select=id,slug,title,date,category,summary&published=eq.true&order=date.desc,id.desc")
    ]).then(function (result) {
      return {
        settings: (result[0] && result[0][0] && result[0][0].data) || null,
        projects: result[1] || [],
        posts: result[2] || []
      };
    });
  }

  function getPost(slug) {
    if (!slug) return Promise.resolve(null);
    return request(
      "/rest/v1/posts?select=*&slug=eq." + encodeURIComponent(slug) + "&published=eq.true&limit=1"
    ).then(function (rows) {
      return (rows && rows[0]) || null;
    });
  }

  /* ---------- 登录会话 ---------- */
  function readSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      return s && s.access_token ? s : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(session) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {}
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function makeSession(data, previous) {
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token || (previous && previous.refresh_token) || "",
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: data.user || (previous && previous.user) || null
    };
  }

  function signIn(email, password) {
    return request("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email: email, password: password }
    }).then(function (data) {
      var session = makeSession(data);
      saveSession(session);
      return session;
    });
  }

  function refreshSession(session) {
    if (!session || !session.refresh_token) {
      return Promise.reject(makeError("登录已过期，请重新登录", 401));
    }
    return request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: session.refresh_token }
    }).then(function (data) {
      var next = makeSession(data, session);
      saveSession(next);
      return next;
    });
  }

  function ensureSession() {
    var session = readSession();
    if (!session) return Promise.resolve(null);
    if (session.expires_at && Date.now() < session.expires_at - 60000) {
      return Promise.resolve(session);
    }
    return refreshSession(session).catch(function () {
      clearSession();
      return null;
    });
  }

  function signOut() {
    var session = readSession();
    clearSession();
    if (session && session.access_token) {
      request("/auth/v1/logout", { method: "POST" }, session.access_token).catch(function () {});
    }
    return Promise.resolve();
  }

  /* ---------- 后台读写（带登录 token） ---------- */
  function adminRequest(path, opts) {
    return ensureSession().then(function (session) {
      if (!session) throw makeError("请先登录", 401);
      return request(path, opts, session.access_token).catch(function (err) {
        if (err.status !== 401) throw err;
        return refreshSession(session).then(function (next) {
          return request(path, opts, next.access_token);
        }).catch(function (nextErr) {
          clearSession();
          throw nextErr;
        });
      });
    });
  }

  function adminGetSettings() {
    return adminRequest("/rest/v1/site_settings?select=*&id=eq.1&limit=1");
  }

  function adminSaveSettings(data) {
    return adminRequest("/rest/v1/site_settings?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: { id: 1, data: data }
    });
  }

  function adminListProjects() {
    return adminRequest("/rest/v1/projects?select=*&order=sort_order.asc,id.asc");
  }

  function adminCreateProject(row) {
    return adminRequest("/rest/v1/projects", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: row
    });
  }

  function adminUpdateProject(id, row) {
    return adminRequest("/rest/v1/projects?id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: row
    });
  }

  function adminDeleteProject(id) {
    return adminRequest("/rest/v1/projects?id=eq." + encodeURIComponent(id), { method: "DELETE" });
  }

  function adminListPosts() {
    return adminRequest("/rest/v1/posts?select=*&order=date.desc,id.desc");
  }

  function adminCreatePost(row) {
    return adminRequest("/rest/v1/posts", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: row
    });
  }

  function adminUpdatePost(id, row) {
    return adminRequest("/rest/v1/posts?id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: row
    });
  }

  function adminDeletePost(id) {
    return adminRequest("/rest/v1/posts?id=eq." + encodeURIComponent(id), { method: "DELETE" });
  }

  window.SiteStore = {
    isConfigured: function () { return configured; },
    getPublicContent: getPublicContent,
    getPost: getPost,
    signIn: signIn,
    signOut: signOut,
    ensureSession: ensureSession,
    currentSession: readSession,
    adminGetSettings: adminGetSettings,
    adminSaveSettings: adminSaveSettings,
    adminListProjects: adminListProjects,
    adminCreateProject: adminCreateProject,
    adminUpdateProject: adminUpdateProject,
    adminDeleteProject: adminDeleteProject,
    adminListPosts: adminListPosts,
    adminCreatePost: adminCreatePost,
    adminUpdatePost: adminUpdatePost,
    adminDeletePost: adminDeletePost
  };
})();
