/* ==========================================================================
   G-Local — scripts principais
   - Divide títulos em palavras para a animação de entrada (.split)
   - Revela blocos ao rolar a página (IntersectionObserver)
   - Estado do header (sobre o hero / compacto)
   - Menu mobile (drawer)
   - Barra de progresso da seção de processo
   - Filtros (quando existirem)
   - Formulário de proposta com POST JSON para o Make.com
   - Aviso de cookies
   ========================================================================== */
(() => {
  "use strict";

  /* --------------------------------------------------------------------- */
  /* 0. Webhook do Make.com                                                 */
  /* --------------------------------------------------------------------- */
  /* Cole abaixo a URL do seu "Custom Webhook".
     Ex.: https://hook.us1.make.com/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
     Enquanto estiver vazia, o formulário funciona em modo demonstração
     (valida, simula o envio e mostra a confirmação). */
  const WEBHOOK_URL = "";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* --------------------------------------------------------------------- */
  /* 1. Títulos divididos em palavras                                       */
  /* --------------------------------------------------------------------- */
  function wrapSplit(el) {
    if (el.dataset.splitDone === "true") return;
    const original = el.textContent.trim();
    const words = original.split(/\s+/);

    el.textContent = "";
    el.classList.add("is-split");
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.style.setProperty("--wi", String(i));
      span.textContent = word;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    el.dataset.splitDone = "true";
  }

  $$(".split").forEach(wrapSplit);

  /* --------------------------------------------------------------------- */
  /* 2. Revelar ao rolar                                                    */
  /* --------------------------------------------------------------------- */
  const revealItems = $$(".reveal, .split");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("in"));
  }

  /* --------------------------------------------------------------------- */
  /* 3. Header                                                              */
  /* --------------------------------------------------------------------- */
  const body = document.body;
  const hero = $("[data-hero]");

  function updateHeader() {
    const y = window.scrollY;
    const heroBottom = hero ? hero.offsetHeight - 120 : 0;
    body.classList.toggle("on-hero", Boolean(hero) && y < heroBottom);
    body.classList.toggle("at-hero", Boolean(hero) && y < 40);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* --------------------------------------------------------------------- */
  /* 4. Menu mobile                                                         */
  /* --------------------------------------------------------------------- */
  const menuBtn = $(".hdr__menu");
  const drawer = $("#drawer");

  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    if (menuBtn) menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    if (drawer) drawer.setAttribute("aria-hidden", String(!open));
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  }
  if (drawer) {
    $$("a", drawer).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && body.classList.contains("menu-open")) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1199) setMenu(false);
  });
  setMenu(false);

  /* --------------------------------------------------------------------- */
  /* 5. Progresso da seção de processo                                      */
  /* --------------------------------------------------------------------- */
  const stepsWrap = $(".steps-wrap");
  if (stepsWrap) {
    const rail = $(".steps__rail i", stepsWrap);
    const steps = $$(".step", stepsWrap);

    const updateSteps = () => {
      const rect = stepsWrap.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const total = rect.height + start * 0.4;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
      if (rail) rail.style.setProperty("--p", progress.toFixed(3));
      const active = Math.ceil(progress * steps.length);
      steps.forEach((s, i) => s.classList.toggle("is-on", i < active));
    };

    updateSteps();
    window.addEventListener("scroll", updateSteps, { passive: true });
    window.addEventListener("resize", updateSteps);
  }

  /* --------------------------------------------------------------------- */
  /* 6. Filtros (mantido para páginas com grid filtrável)                   */
  /* --------------------------------------------------------------------- */
  const filters = $("[data-filters]");
  if (filters) {
    const cards = $$("[data-tag]", $("[data-grid]") || document);
    const buttons = $$("[data-filter]", filters);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        cards.forEach((card) => {
          const show = filter === "todos" || card.dataset.tag === filter;
          card.hidden = !show;
        });
      });
    });
  }

  /* --------------------------------------------------------------------- */
  /* 7. Formulário de proposta → Make.com                                    */
  /* --------------------------------------------------------------------- */
  const form = $("[data-contact-form]");
  if (form) {
    const error = $("[data-form-err]", form);
    const netError = $("[data-form-net]", form);
    const ok = $("[data-form-ok]");
    const btn = $("[type=submit]", form);
    if (ok) ok.hidden = true;
    if (netError) netError.hidden = true;

    async function sendToWebhook(payload) {
      const body = JSON.stringify(payload);

      try {
        const res = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body
        });
        // O Make responde "Accepted" (202) quando o cenário está ativo.
        if (!res.ok) throw new Error("HTTP " + res.status);
      } catch (err) {
        // Fallback: se o navegador bloquear o preflight de CORS, reenvia em
        // modo no-cors. O envio acontece, mas a resposta é opaca.
        const corsBlocked = err instanceof TypeError;
        if (!corsBlocked) throw err;

        console.warn("[G-Local] Envio em modo no-cors (resposta opaca).", err);
        await fetch(WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body
        });
      }
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;

      $$("[required]", form).forEach((field) => {
        const wrap = field.closest(".field");
        const empty = !field.value.trim();
        const badEmail = field.type === "email" && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        const invalid = empty || badEmail;
        if (wrap) wrap.classList.toggle("has-error", invalid);
        if (invalid) valid = false;
      });

      if (error) error.hidden = valid;
      if (netError) netError.hidden = true;

      if (!valid) {
        const first = $(".field.has-error .input", form);
        if (first) first.focus();
        return;
      }

      // Payload exatamente com os campos combinados com o Make.com.
      const payload = {
        nome: (form.elements.namedItem("nome")?.value || "").trim(),
        email: (form.elements.namedItem("email")?.value || "").trim(),
        whatsapp: (form.elements.namedItem("whatsapp")?.value || "").trim(),
        projeto: (form.elements.namedItem("projeto")?.value || "").trim(),
        prazo: (form.elements.namedItem("prazo")?.value || "").trim(),
        mensagem: (form.elements.namedItem("mensagem")?.value || "").trim()
      };

      if (btn) {
        btn.classList.add("is-loading");
        btn.disabled = true;
      }

      try {
        if (!WEBHOOK_URL) {
          // Modo demonstração: valida e simula o envio.
          console.warn("[G-Local] WEBHOOK_URL não configurada em js/main.js. Envio simulado.");
          await new Promise((resolve) => window.setTimeout(resolve, 700));
        } else {
          await sendToWebhook(payload);
        }

        if (ok) ok.hidden = false;
        if (netError) netError.hidden = true;
        form.reset();
        if (ok) ok.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (err) {
        console.error("[G-Local] Falha ao enviar a proposta:", err);
        if (netError) netError.hidden = false;
      } finally {
        if (btn) {
          btn.classList.remove("is-loading");
          btn.disabled = false;
        }
      }
    });

    $$(".input", form).forEach((input) => {
      const clear = () => {
        const wrap = input.closest(".field");
        if (wrap) wrap.classList.remove("has-error");
      };
      input.addEventListener("input", clear);
      input.addEventListener("change", clear);
    });
  }

  /* --------------------------------------------------------------------- */
  /* 8. Aviso de cookies                                                    */
  /* --------------------------------------------------------------------- */
  const cookie = $("[data-cookie]");
  if (cookie) {
    const KEY = "glocal-cookies";
    let choice = null;
    try { choice = localStorage.getItem(KEY); } catch (_) { /* modo privado */ }

    if (!choice) {
      window.setTimeout(() => { cookie.hidden = false; }, 1400);
    }

    const close = (value) => {
      try { localStorage.setItem(KEY, value); } catch (_) { /* ignora */ }
      cookie.hidden = true;
    };

    const accept = $("[data-cookie-ok]", cookie);
    const refuse = $("[data-cookie-no]", cookie);
    if (accept) accept.addEventListener("click", () => close("aceito"));
    if (refuse) refuse.addEventListener("click", () => close("recusado"));

    const reopen = $("[data-cookie-abrir]");
    if (reopen) reopen.addEventListener("click", () => { cookie.hidden = false; });
  }

  /* --------------------------------------------------------------------- */
  /* 9. Ano do rodapé                                                       */
  /* --------------------------------------------------------------------- */
  const year = $("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
