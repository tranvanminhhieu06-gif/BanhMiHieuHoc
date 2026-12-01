/* Bánh Mì Hiếu Học — landing page: tuyển thành viên + kêu gọi đầu tư
   Lưu ý: form chưa nối backend. Xem hàm submitLead() để gửi dữ liệu đi. */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const vnd = n => n.toLocaleString("vi-VN") + "đ";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Menu showcase (chỉ trưng bày, không bán online) ----------
  const SHOWCASE = [
    { name: "Pate trứng", desc: "Pate gan nhà làm, trứng chiên, dưa leo, rau thơm.", price: 15000, art: { type: "bread", f1: "#8A4A2B", f2: "#F6C343", f3: "#3FA34D" }, bg: "#FFE7B8" },
    { name: "Thịt nướng", desc: "Thịt heo nướng sả, đồ chua, ớt, nước sốt đặc biệt.", price: 20000, art: { type: "bread", f1: "#9A3B1C", f2: "#E8452C", f3: "#3FA34D" }, bg: "#FFD9C7" },
    { name: "Combo Kịp giờ học", desc: "Bánh mì ốp la + sữa đậu nành.", price: 18000, art: { type: "combo", f1: "#FDE68A", f2: "#F59E0B", f3: "#4D7C0F", drink: "#EAD9AE" }, bg: "#FFF1C9" },
    { name: "Chay đậu hũ", desc: "Đậu hũ chiên sả, nấm, rau thơm, tương ớt chay.", price: 15000, art: { type: "bread", f1: "#E9C46A", f2: "#84CC16", f3: "#15803D" }, bg: "#E3F7DF" }
  ];
  function artSVG(a) {
    const bread = `<svg viewBox="0 0 220 130" class="bread" aria-hidden="true" style="--f1:${a.f1};--f2:${a.f2};--f3:${a.f3}"><use href="#bread"/></svg>`;
    const cup = `<svg class="cup" viewBox="0 0 120 150" aria-hidden="true" style="--drink:${a.drink}"><use href="#cup"/></svg>`;
    return a.type === "combo" ? bread + cup : a.type === "cup" ? cup : bread;
  }
  $("#menu-grid").innerHTML = SHOWCASE.map(m => `
    <article class="card reveal">
      <div class="card-art ${m.art.type}" style="--art-bg:${m.bg}">${artSVG(m.art)}</div>
      <div class="card-body">
        <h3>${m.name}</h3>
        <p>${m.desc}</p>
        <span class="price">${vnd(m.price)}</span>
      </div>
    </article>`).join("");

  // ---------- Validation ----------
  const isPhone = v => /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.-]/g, ""));
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const RULES = {
    "apply-form": {
      name: v => v.trim().length >= 2 ? "" : "Cho quán xin họ tên của bạn nhé.",
      phone: v => isPhone(v) ? "" : "Số điện thoại chưa đúng (VD: 0901 234 567).",
      school: v => v.trim().length >= 2 ? "" : "Ghi trường hoặc lớp để quán xếp ca phù hợp.",
      role: v => v ? "" : "Chọn một vị trí (hoặc “Chưa chắc”)."
    },
    "invest-form": {
      name: v => v.trim().length >= 2 ? "" : "Cho chúng mình xin họ tên của anh/chị.",
      phone: v => isPhone(v) ? "" : "Số điện thoại chưa đúng (VD: 0901 234 567).",
      email: v => !v.trim() || isEmail(v.trim()) ? "" : "Email chưa đúng định dạng.",
      type: v => v ? "" : "Chọn hình thức hợp tác anh/chị quan tâm."
    }
  };

  function validateField(form, name) {
    const input = form.elements[name];
    const msg = RULES[form.id][name](input.value);
    const err = $("#" + input.id + "-err");
    if (err) err.textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  // TODO: gửi dữ liệu đi (Google Sheet / Apps Script, Formspree, Zalo OA…). Hiện chỉ giả lập.
  function submitLead(kind, data) {
    return new Promise(resolve => setTimeout(() => resolve({ ok: true, kind, data }), 700));
  }

  $$(".lead-form").forEach(form => {
    const fields = Object.keys(RULES[form.id]);
    fields.forEach(n => {
      const el = form.elements[n];
      el.addEventListener("blur", () => { if (el.value || el.getAttribute("aria-invalid")) validateField(form, n); });
      el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") validateField(form, n); });
      el.addEventListener("change", () => { if (el.getAttribute("aria-invalid") === "true") validateField(form, n); });
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const results = fields.map(n => validateField(form, n));
      const firstBad = fields.find((n, i) => !results[i]);
      if (firstBad) { form.elements[firstBad].focus(); return; }

      const btn = form.querySelector("[type=submit]");
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = "Đang gửi…";
      form.setAttribute("aria-busy", "true");

      const fd = new FormData(form);
      const data = Object.fromEntries(fd.entries());
      if (form.id === "apply-form") data.shift = fd.getAll("shift").join(", ");
      const kind = form.id === "apply-form" ? "apply" : "invest";

      try {
        await submitLead(kind, data);
        const box = $("#" + kind + "-success");
        $$("[data-out]", box).forEach(el => { el.textContent = (data[el.dataset.out] || "").trim(); });
        form.hidden = true;
        box.hidden = false;
        box.focus();
      } catch {
        toast("Gửi chưa được, bạn thử lại hoặc gọi 0336 174 256 nhé.");
      } finally {
        btn.disabled = false; btn.textContent = label;
        form.removeAttribute("aria-busy");
      }
    });
  });

  $$("[data-reset]").forEach(b => b.addEventListener("click", () => {
    const kind = b.dataset.reset;
    const form = $("#" + kind + "-form");
    form.reset();
    $$("[aria-invalid]", form).forEach(el => el.removeAttribute("aria-invalid"));
    $$(".error", form).forEach(el => { el.textContent = ""; });
    $("#" + kind + "-success").hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  }));

  // "Ứng tuyển vị trí này" → chọn sẵn vị trí và cuộn tới form
  $$("[data-role]").forEach(b => b.addEventListener("click", () => {
    const form = $("#apply-form");
    if (form.hidden) $("[data-reset=apply]").click();
    const sel = $("#a-role");
    sel.value = b.dataset.role;
    sel.setAttribute("aria-invalid", "false");
    $("#a-role-err").textContent = "";
    sel.classList.remove("flash"); void sel.offsetWidth; sel.classList.add("flash");
    $("#form-ung-tuyen").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    setTimeout(() => $("#a-name").focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    toast(`Đã chọn vị trí: ${b.dataset.role}`);
  }));

  // ---------- Toast ----------
  let toastT;
  function toast(text) {
    const el = $("#toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---------- Mobile nav ----------
  const navBtn = $("#toggle-nav");
  const nav = $("#main-nav");
  navBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
    navBtn.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
    navBtn.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
  });
  nav.addEventListener("click", e => { if (e.target.closest("a") && nav.classList.contains("open")) navBtn.click(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { navBtn.click(); navBtn.focus(); } });

  // ---------- Scroll-driven UI ----------
  if ("IntersectionObserver" in window) {
    // mobile CTA bar: show after hero, hide while a form is on screen
    const bar = $("#mobile-cta");
    let heroVisible = true, formVisible = false;
    const sync = () => bar.classList.toggle("show", !heroVisible && !formVisible);
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; sync(); }).observe($("#hero"));
    const formsOnScreen = new Set();
    const fo = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting ? formsOnScreen.add(en.target) : formsOnScreen.delete(en.target));
      formVisible = formsOnScreen.size > 0; sync();
    }, { threshold: 0.2 });
    $$(".form-card").forEach(f => fo.observe(f));

    // highlight the nav link of the section in the middle of the screen
    const links = $$(".main-nav a");
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => {
          const on = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("is-current", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => {
      const sec = document.getElementById(a.getAttribute("href").slice(1));
      if (sec) navObserver.observe(sec);
    });
  }

  // ---------- Reveal on scroll ----------
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(el => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const siblings = [...en.target.parentElement.children].filter(c => c.classList.contains("reveal"));
        en.target.style.setProperty("--d", `${Math.min(siblings.indexOf(en.target), 5) * 80}ms`);
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(el => io.observe(el));
  }

  $("#year").textContent = new Date().getFullYear();
})();
