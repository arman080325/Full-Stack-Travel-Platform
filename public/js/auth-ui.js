/* TripBoss — shared frontend auth + API helper.
   Include on any page: <script src="/js/auth-ui.js"></script> */
(function () {
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      ...opts,
    });
    let body = null;
    try { body = await res.json(); } catch (_) {}
    return { ok: res.ok, status: res.status, body };
  }

  function toast(msg, isErr) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText =
      "position:fixed;bottom:24px;right:24px;z-index:99999;padding:14px 20px;border-radius:10px;" +
      "font-family:system-ui,sans-serif;font-size:14px;font-weight:600;color:#fff;max-width:320px;" +
      "box-shadow:0 12px 34px rgba(0,0,0,.34);background:" + (isErr ? "#e0555a" : "#12b981");
    document.body.appendChild(t);
    setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = "0"; setTimeout(() => t.remove(), 320); }, 2800);
  }

  window.TB = { api, toast, user: null };

  async function initNavbar() {
    const loginBtn = document.querySelector(".nav-login-btn");
    const { ok, body } = await api("/api/auth/me");
    window.TB.user = ok && body && body.user ? body.user : null;
    if (!loginBtn) return;

    if (window.TB.user) {
      const li = loginBtn.closest(".nav-item") || loginBtn.parentElement;
      if (li && li.parentElement && !document.querySelector(".nav-mytrips")) {
        const tripsLi = document.createElement("li");
        tripsLi.className = "nav-item nav-mytrips";
        tripsLi.innerHTML = '<a href="/mytrips.html" class="nav-link">My Trips</a>';
        li.parentElement.insertBefore(tripsLi, li);
      }
      loginBtn.textContent = "\u23FB " + window.TB.user.name.split(" ")[0];
      loginBtn.href = "#";
      loginBtn.title = "Sign out";
      loginBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        await api("/api/auth/logout", { method: "POST" });
        location.href = "/";
      });
    }
  }

  function wireLogin() {
    const form = document.querySelector("#login-box");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = (form.querySelector('input[type=email]') || {}).value?.trim() || "";
      const password = (form.querySelector('input[type=password]') || {}).value || "";
      const btn = form.querySelector("button, input[type=submit]");
      if (btn) btn.disabled = true;
      const { ok, status, body } = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      if (btn) btn.disabled = false;
      if (ok) location.href = "/";
      else toast(body?.error || (status === 401 ? "Invalid email or password" : "Login failed"), true);
    });
  }

  function wireSignup() {
    const form = document.querySelector("#signup-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (form.querySelector("#fullname")?.value || "").trim();
      const email = (form.querySelector("#email")?.value || "").trim();
      const password = form.querySelector("#password")?.value || "";
      const confirmEl = form.querySelector("#confirm, #confirm-password, #confirmPassword, #cpassword");
      if (confirmEl && confirmEl.value !== password) { toast("Passwords don't match", true); return; }
      if (password.length < 8) { toast("Password must be at least 8 characters", true); return; }
      const btn = form.querySelector("button, input[type=submit]");
      if (btn) btn.disabled = true;
      const { ok, status, body } = await api("/api/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
      if (btn) btn.disabled = false;
      if (ok) location.href = "/";
      else if (status === 409) toast("That email is already registered", true);
      else if (status === 400 && body?.fieldErrors) toast(Object.values(body.fieldErrors)[0], true);
      else toast(body?.error || "Sign up failed", true);
    });
  }

  function wireContact() {
    const form = document.querySelector(".contact-form");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.querySelector('input[type=text]')?.value.trim() || "";
      const email = form.querySelector('input[type=email]')?.value.trim() || "";
      const message = form.querySelector("textarea")?.value.trim() || "";
      const { ok, body } = await api("/api/contact", { method: "POST", body: JSON.stringify({ name, email, message }) });
      if (ok) { toast(body?.message || "Message sent!"); form.reset(); }
      else toast(body?.error || (body?.fieldErrors && Object.values(body.fieldErrors)[0]) || "Could not send message", true);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavbar(); wireLogin(); wireSignup(); wireContact();
  });
})();
