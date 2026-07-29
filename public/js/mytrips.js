/* My Trips — requires auth, lists/creates/deletes saved trips. */
(async function () {
  const wait = () => new Promise((r) => (window.TB ? r() : document.addEventListener("DOMContentLoaded", r)));
  await wait();
  const { api, toast } = window.TB;

  const me = await api("/api/auth/me");
  if (!me.ok) { location.href = "/HTML/login.html"; return; }
  document.getElementById("sub").textContent =
    "Signed in as " + me.body.user.name + " — your saved destinations, all in one place.";

  const listEl = document.getElementById("trips");
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function load() {
    const { ok, body } = await api("/api/trips");
    if (!ok) return;
    const trips = body.trips || [];
    if (!trips.length) {
      listEl.innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>No saved trips yet</strong>Add your first destination above to start planning.</div>';
      return;
    }
    listEl.innerHTML = trips.map((t) => `
      <div class="trip">
        <div>
          <h3>${esc(t.destination)}</h3>
          ${t.country ? `<div class="country">${esc(t.country)}</div>` : ""}
          ${t.notes ? `<div class="notes">${esc(t.notes)}</div>` : ""}
        </div>
        <button class="del" data-id="${t.id}" title="Remove" aria-label="Remove">✕</button>
      </div>`).join("");
  }

  document.getElementById("add-trip").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const destination = f.destination.value.trim();
    const country = f.country.value.trim();
    const notes = f.notes.value.trim();
    if (!destination) return;
    const { ok, body } = await api("/api/trips", { method: "POST", body: JSON.stringify({ destination, country, notes }) });
    if (ok) { f.reset(); toast("Trip saved!"); load(); }
    else toast(body?.error || (body?.fieldErrors && Object.values(body.fieldErrors)[0]) || "Could not save", true);
  });

  listEl.addEventListener("click", async (e) => {
    const btn = e.target.closest(".del");
    if (!btn) return;
    const { ok } = await api("/api/trips/" + btn.dataset.id, { method: "DELETE" });
    if (ok) { toast("Removed"); load(); }
    else toast("Could not remove", true);
  });

  load();
})();
