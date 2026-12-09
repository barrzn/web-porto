// Anonymous message (NGL-style) — backend: Google Apps Script
(function () {
  // Ganti dengan URL Web App Google Apps Script (Deploy > Web app)
  const ENDPOINT = "PASTE_APPS_SCRIPT_WEB_APP_URL";
  const MAX = 500;
  const COOLDOWN_MS = 60000;

  const form = document.getElementById("ngl");
  const nameEl = document.getElementById("ngl-name");
  const ta = document.getElementById("ngl-msg");
  const hp = form?.querySelector(".ac-hp");
  const count = document.getElementById("ngl-count");
  const note = document.getElementById("ngl-note");
  const send = document.getElementById("ngl-send");
  const list = document.getElementById("qa-list");
  const total = document.getElementById("qa-total");
  const prev = document.getElementById("qa-prev");
  const next = document.getElementById("qa-next");
  if (
    !(form instanceof HTMLFormElement) ||
    !(ta instanceof HTMLTextAreaElement) ||
    !(nameEl instanceof HTMLInputElement) ||
    !note ||
    !list
  )
    return;

  const openedAt = Date.now();
  const defaultNote = note.textContent;

  // Textarea tumbuh mengikuti isi, mulai dari 1 baris (setinggi input)
  const grow = () => {
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight + 2, 220) + "px";
    ta.classList.toggle("is-multi", ta.scrollHeight > 60);
  };
  const updateCount = () => {
    if (count) {
      count.textContent = ta.value.length + "/" + MAX;
      count.classList.toggle("is-max", ta.value.length >= MAX);
    }
    grow();
  };
  ta.addEventListener("input", updateCount);
  // Enter = kirim, Shift+Enter = baris baru
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  const getLast = () => {
    try {
      return Number(localStorage.getItem("ngl_last") || 0);
    } catch {
      return 0;
    }
  };
  const setLast = () => {
    try {
      localStorage.setItem("ngl_last", String(Date.now()));
    } catch {}
  };
  const done = (text: string | null) => {
    form.reset();
    updateCount();
    note.textContent = text;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = ta.value.trim();
    const name = nameEl.value.trim();
    if (!message) {
      note.textContent = "Please write a message first.";
      ta.focus();
      return;
    }

    // Bot: honeypot terisi atau submit terlalu cepat -> pura-pura sukses
    if (
      (hp instanceof HTMLInputElement && hp.value) ||
      Date.now() - openedAt < 2500
    ) {
      done("Sent!");
      return;
    }

    const wait = COOLDOWN_MS - (Date.now() - getLast());
    if (wait > 0) {
      note.textContent =
        "Wait " + Math.ceil(wait / 1000) + "s before sending again.";
      return;
    }

    if (send instanceof HTMLButtonElement) send.disabled = true;
    note.textContent = "Sending...";
    try {
      // text/plain menghindari CORS preflight ke Apps Script
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name, message }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "failed");
      setLast();
      done(
        "Sent! Thanks" + (name ? ", " + name : "") + ". Check Answered later.",
      );
      form.classList.remove("is-sent");
      void form.offsetWidth;
      form.classList.add("is-sent");
      setTimeout(() => (note.textContent = defaultNote), 6000);
    } catch (err) {
      note.textContent =
        err instanceof Error && err.message === "busy"
          ? "Too busy right now, try again shortly."
          : "Failed to send. Try again later.";
    } finally {
      if (send instanceof HTMLButtonElement) send.disabled = false;
    }
  });

  // ---------- Answered (strip horizontal) ----------
  const ago = (iso: string | number | Date) => {
    const s = Math.max(
      1,
      Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
    );
    const steps = [
      [31536000, "y"],
      [2592000, "mo"],
      [604800, "w"],
      [86400, "d"],
      [3600, "h"],
      [60, "m"],
    ];
    for (const [sec, u] of steps)
      if (s >= sec) return Math.floor(s / sec) + u + " ago";
    return "just now";
  };

  const el = (tag: string, cls: string, text: string | null | undefined) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text; // textContent = aman dari XSS
    return n;
  };

  const syncNav = () => {
    const atEnd = list.scrollLeft >= list.scrollWidth - list.clientWidth - 2;
    list.classList.toggle("at-end", atEnd);
    if (prev instanceof HTMLButtonElement) prev.disabled = list.scrollLeft <= 2;
    if (next instanceof HTMLButtonElement) next.disabled = atEnd;
  };
  const step = (dir: number) => {
    const item = list.querySelector("li");
    const w = item ? item.getBoundingClientRect().width + 14 : 300;
    list.scrollBy({ left: dir * w, behavior: "smooth" });
  };
  prev?.addEventListener("click", () => step(-1));
  next?.addEventListener("click", () => step(1));
  list.addEventListener("scroll", syncNav, { passive: true });
  window.addEventListener("resize", syncNav);

  const render = (items: { length: string }) => {
    list.replaceChildren();
    if (total) total.textContent = items.length ? "(" + items.length + ")" : "";
    if (!items.length) {
      list.append(el("li", "qa-empty", "No answers yet. Be the first to ask."));
    } else {
      for (const it of items) {
        const who = (it.n || "").trim() || "anonymous";
        const li = el("li", "qa-item");
        const top = el("div", "qa-top");
        top.append(
          el("span", "qa-av", who.charAt(0).toUpperCase()),
          el("span", "qa-who", who),
          el("span", "qa-time", ago(it.at)),
        );
        li.append(top, el("p", "qa-q", it.q), el("p", "qa-a", it.a));
        list.append(li);
      }
    }
    syncNav();
  };

  fetch(ENDPOINT)
    .then((r) => r.json())
    .then((d) => render(Array.isArray(d.items) ? d.items : []))
    .catch(() => {
      list.replaceChildren(
        el("li", "qa-empty", "Answers could not be loaded."),
      );
      syncNav();
    });
})();
