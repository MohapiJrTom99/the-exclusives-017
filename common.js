/* =====================================================
   THE EXCLUSIVES 017 - SHARED CODE (cart, search, menus)
   Used by both the Eats page (index.html) and the Bakery
   page (bakery.html). The cart is shared between them.
   ===================================================== */

const WHATSAPP = "27829764508";        // 082 976 4508 in international format (no +, no spaces)
const PHONE_SHOW = "082 976 4508";

const $ = (s) => document.querySelector(s);
const cents = (r) => Math.round(r * 100);
const TIP = { v: 0, reset: function () { this.v = 0; if (typeof tipSync === "function") tipSync(); } };
const money = (c) => "R" + (c % 100 === 0 ? (c / 100) + ".00" : (c / 100).toFixed(2));

/* ---- Cart (saved in the browser, shared by both pages) ---- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem("ex017cart") || "[]"); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem("ex017cart", JSON.stringify(cart)); } catch (e) {} };

/* ---- Stock: quantities the owner sets in the admin page ----
   No number = no limit. 0 = sold out. A number = that many left. */
const stockWatch = [];
function stockId(n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
function stockQty(name) {
  const m = window.exStock; if (!m) return undefined;
  const v = m.get(stockId(name));
  return typeof v === "number" ? Math.max(0, v) : undefined;
}
function isOut(name) { const q = stockQty(name); return q !== undefined && q <= 0; }
function exWatch(btn, name, row) {
  const label = btn.textContent;
  const apply = () => {
    const out = isOut(name);
    btn.disabled = out; btn.classList.toggle("out", out);
    btn.textContent = out ? "Sold out" : label;
    if (row) row.classList.toggle("soldout", out);
  };
  stockWatch.push(apply); apply();
}
window.addEventListener("ex-stock", () => stockWatch.forEach((f) => f()));

/* ---- Flavours: Mild (yellow), Sweet Chilli (orange), Hot (red). Optional, picked on the menu. ---- */
const FLAVOURS = [{ k: "Mild", cls: "mild" }, { k: "Sweet Chilli", cls: "sweet" }, { k: "Hot", cls: "hot" }];
const flClass = (k) => { const f = FLAVOURS.find((x) => x.k === k); return f ? f.cls : ""; };
/* builds the three coloured buttons; tap one to choose it, tap again to clear. Returns { el, get } */
function flavourPicker() {
  const el = document.createElement("div");
  el.className = "flv"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Choose a flavour (optional)");
  let cur = "";
  FLAVOURS.forEach((f) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "flv-b " + f.cls; b.textContent = f.k; b.setAttribute("aria-pressed", "false");
    b.onclick = () => {
      cur = cur === f.k ? "" : f.k;
      el.querySelectorAll(".flv-b").forEach((x) => { const on = x.textContent === cur; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
    };
    el.appendChild(b);
  });
  return { el: el, get: () => cur };
}

const YOCO_URL = "https://pay.yoco.com/est-o17-thee-exclusives";
const waLink = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hi The Exclusives, I have a question.");
["heroWa", "contactWa", "waFloat", "footWa", "footWaIcon", "bucketWa"].forEach((id) => { const el = document.getElementById(id); if (el) el.href = waLink; });
const pl = $("#phoneLink"); if (pl) { pl.href = "tel:+" + WHATSAPP; pl.textContent = PHONE_SHOW; }
$("#yr").textContent = new Date().getFullYear();

let tt;
function toast(t) {
  const el = $("#toast"); el.textContent = t; el.classList.add("on");
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 1800);
}

const inCart = (name) => cart.reduce((a, x) => a + (x.n === name ? x.q : 0), 0); /* all flavours of one item share its stock */
function addToCart(name, price, flavour) {
  flavour = FLAVOURS.some((x) => x.k === flavour) ? flavour : "";
  const f = cart.find((x) => x.n === name && (x.f || "") === flavour);
  const left = stockQty(name);
  if (left !== undefined && inCart(name) >= left) { toast(left <= 0 ? "Sorry, " + name + " is sold out" : "Only " + left + " left of " + name); return; }
  if (f) f.q++; else { const it = { n: name, c: cents(price), q: 1 }; if (flavour) it.f = flavour; cart.push(it); }
  const od = $("#orderDone"); if (od) od.hidden = true;
  save(); renderCart(); toast("Added to your order");
  const b = $("#cartBtn"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
}

function renderCart() {
  const wrap = $("#cartItems");
  wrap.innerHTML = "";
  let total = 0, count = 0;
  cart.forEach((it, i) => {
    total += it.c * it.q; count += it.q;
    const r = document.createElement("div");
    r.className = "line";
    r.innerHTML = "<div class='nm'><span></span><small></small></div><div class='qty'><button>&minus;</button><span></span><button>+</button></div>";
    r.querySelector(".nm span").textContent = it.n;
    if (it.f && flClass(it.f)) { const t = document.createElement("em"); t.className = "flt " + flClass(it.f); t.textContent = it.f; r.querySelector(".nm span").after(t); }
    r.querySelector("small").textContent = money(it.c) + " each";
    r.querySelector(".qty span").textContent = it.q;
    const [minus, plus] = r.querySelectorAll("button");
    minus.onclick = () => { it.q--; if (it.q <= 0) cart.splice(i, 1); save(); renderCart(); };
    plus.onclick = () => {
      const left = stockQty(it.n);
      if (left !== undefined && inCart(it.n) >= left) { toast("Only " + left + " left of " + it.n); return; }
      it.q++; save(); renderCart();
    };
    wrap.appendChild(r);
  });
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total + (cart.length ? TIP.v * 100 : 0));
  $("#cartEmpty").hidden = cart.length > 0;
  $("#checkout").hidden = cart.length === 0;
  if (typeof syncBar === "function" && typeof orderBar !== "undefined") syncBar();
}

const drawer = $("#drawer"), overlay = $("#overlay");

/* ---- Bottom "View your order" bar (phones): always in thumb reach, hides while the order panel is open ---- */
const orderBar = document.createElement("button");
orderBar.id = "orderBar"; orderBar.type = "button"; orderBar.className = "orderbar"; orderBar.hidden = true;
orderBar.innerHTML = '<span class="ob-n" id="obN">0</span><span class="ob-l">View your order</span><span class="ob-t" id="obT"></span>';
document.body.appendChild(orderBar);
function syncBar() {
  const n = cart.reduce((a, x) => a + x.q, 0), t = cart.reduce((a, x) => a + x.q * x.c, 0);
  const show = n > 0 && !drawer.classList.contains("on");
  if (show && orderBar.hidden) { orderBar.classList.remove("in"); void orderBar.offsetWidth; orderBar.classList.add("in"); }
  orderBar.hidden = !show;
  document.body.classList.toggle("has-bar", show);
  $("#obN").textContent = n; $("#obT").textContent = money(t);
  orderBar.setAttribute("aria-label", "View your order, " + n + (n === 1 ? " item, " : " items, ") + money(t));
}
function openCart() { drawer.classList.add("on"); overlay.classList.add("on"); drawer.setAttribute("aria-hidden", "false"); syncBar(); }
function closeCart() { drawer.classList.remove("on"); overlay.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); syncBar(); }
orderBar.onclick = openCart;
$("#cartBtn").onclick = openCart;
$("#closeCart").onclick = closeCart;
overlay.onclick = closeCart;
$("#clearBtn").onclick = () => { cart = []; save(); renderCart(); };

document.querySelectorAll("input[name=mode]").forEach((r) => {
  r.onchange = () => {
    const del = document.querySelector("input[name=mode]:checked").value === "Delivery";
    $("#addrField").hidden = !del;
    /* the second pay choice reads differently for delivery: cash when it arrives */
    $("#payCollectTxt").textContent = del ? "Pay cash on delivery" : "Pay when I collect";
  };
});

/* ---- Open / closed: the owner can close online ordering from the admin page ---- */
function storeClosed() { return !!(window.exStoreInfo && window.exStoreInfo.open === false); }
function closedMsg() {
  const m = window.exStoreInfo && window.exStoreInfo.message;
  return (m && String(m).trim()) || "We are closed right now. You can look at the menu, but we can't take orders until we open.";
}
function applyStore() {
  const closed = storeClosed();
  let bar = document.getElementById("closedBar");
  if (closed && !bar) {
    bar = document.createElement("div"); bar.id = "closedBar"; bar.className = "closedbar"; bar.setAttribute("role", "status");
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (bar) { bar.hidden = !closed; bar.textContent = closed ? closedMsg() : ""; }
  const btn = $("#sendBtn");
  if (btn && !btn.dataset.busy) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.disabled = closed;
    btn.textContent = closed ? "Ordering is closed" : btn.dataset.label;
  }
  let note = document.getElementById("closedNote");
  if (closed && !note && btn) {
    note = document.createElement("p"); note.id = "closedNote"; note.className = "closednote";
    btn.parentNode.insertBefore(note, btn);
  }
  if (note) { note.hidden = !closed; note.textContent = closed ? closedMsg() : ""; }
}
window.addEventListener("ex-store", applyStore);
applyStore();

/* ---- Place order: goes straight to the owner's order list ---- */
let attempt = null; /* keeps the same reference if the first try was slow, so an order is never saved twice */
function showDone(ref, name, phone, d) {
  cart = []; save(); renderCart();
  $("#cartEmpty").hidden = true;
  const amt = money(d.total);
  $("#doneRef").textContent = ref; $("#doneName").textContent = name; $("#donePhone").textContent = phone;
  $("#doneTotal").textContent = amt + (d.mode === "Delivery" ? " (delivery fee not included)" : "");
  document.querySelectorAll(".doneAmt").forEach((el) => { el.textContent = amt; });
  document.querySelectorAll(".doneRefTxt").forEach((el) => { el.textContent = ref; });
  $("#doneFeeNote").textContent = d.mode === "Delivery" ? " plus the delivery fee we confirm with you" : "";
  $("#donePay").href = YOCO_URL;
  $("#doneOnline").hidden = d.payMethod === "collect";
  $("#doneCollect").hidden = d.payMethod !== "collect";
  $("#doneCollect").innerHTML = d.mode === "Delivery"
    ? '<p class="done-lead">You will pay cash on delivery.</p><p>Please have <b>' + amt + '</b> plus the delivery fee ready when your order arrives, and tell us your order number <b>' + ref + '</b>.</p>'
    : '<p class="done-lead">You will pay when you collect.</p><p>Please pay <b>' + amt + '</b> when you collect, and tell us your order number <b>' + ref + '</b>.</p>';
  $("#orderDone").hidden = false;
  TIP.reset();
  ["cName", "cPhone", "cAddr", "cNote"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = ""; });
  attempt = null;
}
$("#doneClose").onclick = () => { $("#orderDone").hidden = true; closeCart(); renderCart(); };

$("#sendBtn").onclick = async () => {
  if (!cart.length) return;
  if (storeClosed()) { toast(closedMsg()); return; }
  const name = $("#cName").value.trim();
  const mode = document.querySelector("input[name=mode]:checked").value;
  const addr = $("#cAddr").value.trim();
  const note = $("#cNote").value.trim();
  const phone = $("#cPhone").value.trim();
  const payMethod = document.querySelector("input[name=paym]:checked").value;
  if (!name) { toast("Please enter your name"); $("#cName").focus(); return; }
  if (phone.replace(/\D/g, "").length < 9) { toast("Please enter your phone number"); $("#cPhone").focus(); return; }
  if (mode === "Delivery" && !addr) { toast("Please enter your delivery address"); $("#cAddr").focus(); return; }
  const gone = cart.find((it) => { const q = stockQty(it.n); return q !== undefined && inCart(it.n) > q; });
  if (gone) {
    const q = stockQty(gone.n);
    toast(q <= 0 ? "Sorry, " + gone.n + " is sold out. Please remove it from your order." : "Sorry, only " + q + " left of " + gone.n + ". Please lower the number.");
    return;
  }
  if (!window.exOrders) { toast("We can't take online orders right now. Please call " + PHONE_SHOW + "."); return; }

  let total = 0;
  cart.forEach((it) => { total += it.c * it.q; });
  const tipC = Math.max(0, Math.min(500, TIP.v | 0)) * 100;
  total += tipC;
  const data = {
    name: name, phone: phone, mode: mode, address: addr, note: note, total: total, payMethod: payMethod,
    items: cart.map((it) => (it.f ? { n: it.n, q: it.q, c: it.c, f: it.f } : { n: it.n, q: it.q, c: it.c })).concat(tipC ? [{ n: "Tip", q: 1, c: tipC }] : []),
    site: /bakery/i.test(location.pathname) ? "bakery" : "eats"
  };
  const sig = JSON.stringify([data.items, name, phone, payMethod]);
  if (!attempt || attempt.sig !== sig) attempt = { sig: sig, ref: null, slow: false };

  const btn = $("#sendBtn"), label = btn.textContent;
  btn.dataset.busy = "1"; btn.disabled = true; btn.textContent = "Sending your order...";
  try {
    const r = window.exOrders.save(data, attempt.ref);
    attempt.ref = r.ref;
    await Promise.race([r.done, new Promise((_, rej) => setTimeout(() => rej({ code: "timeout" }), 15000))]);
    showDone(r.ref, name, phone, data);
  } catch (e) {
    if (e && e.code === "timeout") {
      attempt.slow = true;
      toast("Your signal is slow. Please tap Place order again.");
    } else if (e && e.code === "permission-denied" && attempt.slow) {
      try { window.exOrders.notify(data, attempt.ref); } catch (x) {}
      showDone(attempt.ref, name, phone, data); /* the earlier slow try did go through */
    } else {
      toast("Sorry, we could not send your order. Please try again, or call " + PHONE_SHOW + ".");
    }
  }
  delete btn.dataset.busy; btn.disabled = false; btn.textContent = label;
  applyStore();
};

/* ---- Lightbox (tap a photo to enlarge) ---- */
const lb = $("#lightbox"), lbImg = $("#lbImg");
function zoom(src, alt) { lbImg.src = src; lbImg.alt = alt || ""; lb.classList.add("on"); }
document.querySelectorAll(".gallery img, .board img, .zoomable").forEach((im) => im.onclick = () => zoom(im.currentSrc || im.src, im.alt));
lb.onclick = () => lb.classList.remove("on");
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { lb.classList.remove("on"); closeCart(); } });

/* ---- Nav ---- */
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  let me = null; try { me = JSON.parse(localStorage.getItem("ex017cust") || "null"); } catch (e) {}
  const links = [...document.querySelectorAll("#nav a")];
  const main = links.filter((a) => !/^#(faq|contact)$/.test(a.getAttribute("href")) && !a.classList.contains("nav-switch"));
  const sw = links.find((a) => a.classList.contains("nav-switch"));
  const logo = document.querySelector(".logo img");
  const d = document.createElement("div");
  d.className = "nav-drawer"; d.id = "navDrawer"; d.setAttribute("aria-hidden", "true");
  d.innerHTML =
    '<div class="nd-top"><img src="' + (logo ? logo.getAttribute("src") : "images/logo.png") + '" alt=""><button class="nd-x" type="button" aria-label="Close menu">&times;</button></div>' +
    '<div class="nd-hi">Hungry?</div>' +
    '<p class="nd-sub">' + (me && me.name ? "Hi " + esc(String(me.name).split(" ")[0]) + ", what will it be today?" : "Fresh food from Kwa-Thema, Springs.") + "</p>" +
    (sw ? '<a class="nd-card hot" href="' + esc(sw.getAttribute("href")) + '">' + esc(sw.textContent.replace(/[→ ]/g, "").trim()) + "</a>" : "") +
    main.map((a) => '<a class="nd-card" href="' + esc(a.getAttribute("href")) + '">' + esc(a.textContent.trim()) + "</a>").join("") +
    '<a class="nd-card" href="index.html#events" data-events>Events</a>' +
    '<button class="nd-card dark" type="button" data-survey>Tell us what you think</button>' +
    '<div class="nd-sup shut"><button type="button">Support</button><div class="nd-sl">' +
    '<a href="#faq">FAQ</a><a href="#contact">Contact us</a><a href="#contact">Find us</a><a href="policies.html?v=4">Delivery &amp; policies</a></div></div>';
  document.body.appendChild(d);
  const open = () => { d.classList.add("on"); d.setAttribute("aria-hidden", "false"); document.body.classList.add("nd-open"); };
  const close = () => { d.classList.remove("on"); d.setAttribute("aria-hidden", "true"); document.body.classList.remove("nd-open"); };
  $("#menuToggle").onclick = open;
  d.querySelector(".nd-x").onclick = close;
  d.querySelector(".nd-sup>button").onclick = () => d.querySelector(".nd-sup").classList.toggle("shut");
  d.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  window.addEventListener("resize", () => { if (innerWidth > 960) close(); });
  d.querySelector("[data-survey]").onclick = () => { close(); window.exSurvey && window.exSurvey(); };
})();

/* ---- Hero slideshow ---- */
(function () {
  const box = $("#heroSlides"); if (!box) return;
  const slides = [...box.querySelectorAll(".slide")], dots = $("#heroDots");
  if (slides.length < 2) return;
  let i = 0, t = null;
  slides.forEach((s, n) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show slide " + (n + 1)); b.onclick = () => { show(n); play(); }; dots.appendChild(b); });
  function show(n) { i = (n + slides.length) % slides.length; slides.forEach((s, k) => s.classList.toggle("on", k === i)); [...dots.children].forEach((b, k) => b.classList.toggle("on", k === i)); }
  function play() { clearInterval(t); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; t = setInterval(() => show(i + 1), 5500); }
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); play(); } });
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(t) : play()));
  box.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", () => {
    const k = a.dataset.go;
    setTimeout(() => { const ch = [...document.querySelectorAll("#chips button")].find((b) => (b.dataset.cat || "").toLowerCase().includes(k)); if (ch) ch.click(); }, 50);
  }));
  show(0); play();
})();

/* ---- Survey (4 questions) ---- */
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const FACES = [["😠", "Bad"], ["🙁", "Meh"], ["😐", "OK"], ["🙂", "Good"], ["😍", "Great"]];
  const LIKES = ["Taste", "Portion size", "Price", "Speed", "Delivery", "Packaging", "Friendly service"];
  const FIX = ["Taste", "Portion size", "Price", "Waiting time", "Delivery", "Packaging", "More menu choice", "Nothing, all good"];
  const KEY = "ex017survey";
  let a, step, el;
  function build() {
    el = document.createElement("div"); el.className = "sv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Tell us what you think");
    document.body.appendChild(el);
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
  }
  function close() { el.classList.remove("on"); document.body.classList.remove("sv-open"); }
  function opts(list, key) {
    return '<div class="sv-opts">' + list.map((o) => '<button type="button" data-k="' + key + '" data-v="' + esc(o) + '" class="' + (a[key].includes(o) ? "on" : "") + '">' + esc(o) + "</button>").join("") + "</div>";
  }
  function render() {
    const q = [
      ["How was your last experience with us?", '<div class="sv-faces">' + FACES.map((f, n) => '<button type="button" data-r="' + (n + 1) + '" class="' + (a.rating === n + 1 ? "on" : "") + '" aria-label="' + f[1] + '">' + f[0] + "<small>" + f[1] + "</small></button>").join("") + "</div>"],
      ["What do you like most? (pick any)", opts(LIKES, "likes")],
      ["What should we improve? (pick any)", opts(FIX, "improve")],
      ["Anything else you want to tell us? (optional)", '<textarea id="svT" maxlength="500" placeholder="Your idea, a dish you want, or a problem you had">' + esc(a.comment) + "</textarea>"]
    ][step];
    const ok = step === 0 ? a.rating > 0 : step === 1 ? a.likes.length > 0 : step === 2 ? a.improve.length > 0 : true;
    el.innerHTML = '<div class="sv-card"><div class="sv-h"><h3>Your feedback</h3><button class="sv-x" type="button" aria-label="Close">&times;</button></div>' +
      '<p class="sv-p">Takes 30 seconds. Question ' + (step + 1) + " of 4.</p><div class=\"sv-bar\"><i style=\"width:" + (step + 1) * 25 + '%"></i></div>' +
      '<p class="sv-q">' + q[0] + "</p>" + q[1] +
      '<div class="sv-nav">' + (step > 0 ? '<button class="btn" type="button" data-back>Back</button>' : "") +
      '<button class="btn btn-red" type="button" data-next' + (ok ? "" : " disabled") + ">" + (step === 3 ? "Send feedback" : "Next") + "</button></div></div>";
  }
  function done(msg) {
    el.innerHTML = '<div class="sv-card"><div class="sv-thanks"><b>🙏</b><h3 style="font-family:Anton,sans-serif;font-weight:400;font-size:1.8rem;text-transform:uppercase">Thank you!</h3><p class="sv-p" style="margin:8px 0 18px">' + msg + '</p><button class="btn btn-red" type="button" data-close>Close</button></div></div>';
  }
  function submit() {
    let me = null; try { me = JSON.parse(localStorage.getItem("ex017cust") || "null"); } catch (e) {}
    const payload = { rating: a.rating, likes: a.likes, improve: a.improve, comment: a.comment.trim().slice(0, 500), name: me && me.name ? me.name : "", phone: me && me.phone ? me.phone : "", site: document.body.classList.contains("bakery") ? "bakery" : "eats" };
    done("Sending...");
    let tries = 0;
    const go = () => {
      if (window.exOrders && window.exOrders.saveFeedback) {
        window.exOrders.saveFeedback(payload).then(() => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} done("We read every answer. It helps us make the food better."); }, () => done("Could not send right now. Please try again later."));
      } else if (++tries < 20) setTimeout(go, 300);
      else done("Could not send right now. Please try again later.");
    };
    go();
  }
  window.exSurvey = function () {
    if (!el) build();
    let last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
    a = { rating: 0, likes: [], improve: [], comment: "" }; step = 0;
    if (Date.now() - last < 6 * 3600e3) { el.classList.add("on"); document.body.classList.add("sv-open"); done("You already sent feedback today. Thank you!"); return; }
    render(); el.classList.add("on"); document.body.classList.add("sv-open");
  };
  document.addEventListener("click", (e) => {
    if (!el || !el.classList.contains("on") || !el.contains(e.target)) return;
    const t = e.target;
    if (t.closest(".sv-x") || t.closest("[data-close]")) return close();
    const r = t.closest("[data-r]"); if (r) { a.rating = +r.dataset.r; return render(); }
    const o = t.closest("[data-k]");
    if (o) {
      const k = o.dataset.k, v = o.dataset.v, none = "Nothing, all good";
      const i = a[k].indexOf(v);
      if (i >= 0) a[k].splice(i, 1);
      else { if (k === "improve") { if (v === none) a[k] = []; else a[k] = a[k].filter((x) => x !== none); } a[k].push(v); }
      return render();
    }
    if (t.closest("[data-back]")) { const ta = $("#svT"); if (ta) a.comment = ta.value; step--; return render(); }
    if (t.closest("[data-next]")) { const ta = $("#svT"); if (ta) a.comment = ta.value; if (step === 3) return submit(); step++; render(); }
  });
})();

/* ---- Announcement bar (each page sets window.EX_MSGS) ---- */
let mi = 0;
setInterval(() => {
  const m = window.EX_MSGS || []; if (m.length < 2) return;
  mi = (mi + 1) % m.length; $("#announce").textContent = m[mi];
}, 4000);

/* ---- Menu builder: chips + item rows + search ---- */
/* little picture for each category button */
const CAT_ICONS = [["extra", "\u2795"], ["kota", "\u{1F96A}"], ["cheese", "\u{1F9C0}"], ["chip", "\u{1F35F}"], ["burger", "\u{1F354}"], ["chicken", "\u{1F357}"], ["wing", "\u{1F357}"], ["wrap", "\u{1F32F}"], ["drink", "\u{1F964}"], ["tea", "\u2615"], ["coffee", "\u2615"], ["bake", "\u{1F950}"], ["bucket", "\u{1F381}"], ["cake", "\u{1F382}"], ["bread", "\u{1F956}"], ["all", "\u{1F37D}\uFE0F"]];
const catIcon = (nm) => { const k = String(nm).toLowerCase(); const f = CAT_ICONS.find((x) => k.includes(x[0])); return f ? f[1] : ""; };
/* the sticky bar sits just under the header, so tell the CSS how tall the header is */
function setHdr() { const h = document.querySelector(".site-header"); if (h) document.documentElement.style.setProperty("--hdr", h.offsetHeight + "px"); }
setHdr(); window.addEventListener("resize", setHdr); window.addEventListener("load", setHdr);

function createMenu(opts) {
  const chipsEl = $(opts.chips), listEl = $(opts.list), noRes = $(opts.noResults);
  const MENU = opts.menu;
  let active = "All", query = "";

  function renderChips() {
    chipsEl.innerHTML = "";
    ["All"].concat(MENU.filter((c) => !c.searchOnly).map((c) => c.cat)).forEach((nm) => {
      const b = document.createElement("button");
      b.className = "chip" + (nm === active ? " on" : "");
      b.dataset.cat = nm;
      const ic = catIcon(nm);
      if (ic) { const s = document.createElement("span"); s.className = "chip-ic"; s.setAttribute("aria-hidden", "true"); s.textContent = ic; b.appendChild(s); }
      b.appendChild(document.createTextNode(nm));
      b.onclick = () => {
        active = nm; renderChips(); render();
        const top = listEl.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 60) - 70;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      };
      chipsEl.appendChild(b);
    });
  }

  function render() {
    listEl.innerHTML = "";
    let shown = 0;
    MENU.forEach((c) => {
      if (c.searchOnly && !query) return;
      if (!query && active !== "All" && c.cat !== active) return;
      const items = c.items.filter((it) => !query || (it.n + " " + (it.d || "") + " " + c.cat).toLowerCase().includes(query));
      if (!items.length) return;
      const sec = document.createElement("div");
      sec.className = "cat";
      sec.innerHTML = "<h3></h3><p class='cat-note'></p><img class='cat-img' alt='' loading='lazy'><div class='cat-grid'></div>";
      sec.querySelector("h3").textContent = c.cat;
      const nt = sec.querySelector(".cat-note"); if (c.note) nt.textContent = c.note; else nt.remove();
      const im = sec.querySelector(".cat-img"); if (c.img && !query) im.src = c.img; else im.remove();
      const grid = sec.querySelector(".cat-grid");
      items.forEach((it) => {
        shown++;
        const row = document.createElement("div");
        row.className = "item";
        row.innerHTML = "<span class='ico'></span><div class='info'><h4></h4><p></p></div><div class='foot'><div class='price'></div><button class='add'>Add</button></div>";
        const ico = row.querySelector(".ico"); if (it.icon) ico.textContent = it.icon; else ico.remove();
        row.querySelector("h4").textContent = it.n;
        const p = row.querySelector("p"); if (it.d) p.textContent = it.d; else p.remove();
        row.querySelector(".price").textContent = money(cents(it.p));
        const addBtn = row.querySelector(".add");
        let picker = null;
        if (c.flavours) { picker = flavourPicker(); row.querySelector(".info").appendChild(picker.el); }
        const leftQ = stockQty(it.cartName || it.n);
        if (leftQ !== undefined && leftQ > 0 && leftQ <= 5) { const lf = document.createElement("span"); lf.className = "left"; lf.textContent = "Only " + leftQ + " left"; row.querySelector(".info").appendChild(lf); }
        if (isOut(it.cartName || it.n)) { row.classList.add("soldout"); addBtn.disabled = true; addBtn.classList.add("out"); addBtn.textContent = "Sold out"; }
        else addBtn.onclick = () => addToCart(it.cartName || it.n, it.p, picker ? picker.get() : "");
        grid.appendChild(row);
      });
      if (c.pics && !query) {
        const pr = document.createElement("div"); pr.className = "cat-pics";
        c.pics.forEach((src) => { const im2 = document.createElement("img"); im2.src = src; im2.alt = c.cat + " photo"; im2.loading = "lazy"; pr.appendChild(im2); });
        pr.style.gridTemplateColumns = "repeat(" + Math.min(c.pics.length, 3) + ",1fr)";
        sec.appendChild(pr);
      }
      if (c.vid && !query) {
        const vd = document.createElement("video"); vd.className = "cat-vid"; vd.src = c.vid[0]; vd.poster = c.vid[1];
        vd.controls = true; vd.muted = true; vd.loop = true; vd.playsInline = true; vd.preload = "none";
        sec.appendChild(vd);
      }
      listEl.appendChild(sec);
    });
    noRes.hidden = shown > 0;
  }

  // search button + panel
  const sp = $("#searchPanel"), si = $("#searchInput");
  $("#searchBtn").onclick = () => {
    sp.hidden = !sp.hidden;
    if (!sp.hidden) { si.focus(); listEl.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else { si.value = ""; query = ""; render(); }
  };
  si.oninput = () => { query = si.value.trim().toLowerCase(); render(); };

  window.addEventListener("ex-stock", render);
  renderChips(); render();
}

renderCart();

/* Images that fail on a weak signal retry by themselves */
(function () {
  function retry(img) {
    const n = +(img.dataset.retry || 0);
    if (n >= 4) return;
    img.dataset.retry = n + 1;
    if (!img.dataset.src0) img.dataset.src0 = img.getAttribute("src");
    setTimeout(() => {
      const base = img.dataset.src0.split("?")[0];
      img.src = base + "?r=" + Date.now();
    }, 1500 * (n + 1));
  }
  document.addEventListener("error", (e) => {
    if (e.target && e.target.tagName === "IMG") retry(e.target);
  }, true);
  function fixAll() {
    document.querySelectorAll("img").forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) { img.dataset.retry = 0; retry(img); }
    });
  }
  window.addEventListener("online", fixAll);
  window.addEventListener("load", () => setTimeout(fixAll, 2500));
})();

/* Install as an app + works when the signal drops */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* Install button (Android Chrome) + hide the install section inside the app */
(function () {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const sec = document.getElementById("install");
  if (standalone && sec) sec.style.display = "none";
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferred = e;
    const b = document.getElementById("installBtn"); if (b) b.hidden = false;
  });
  const b = document.getElementById("installBtn");
  if (b) b.addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt(); await deferred.userChoice; deferred = null; b.hidden = true;
  });
  window.addEventListener("appinstalled", () => { if (sec) sec.style.display = "none"; });
})();

/* ---- Customer registration: asked once, on the first visit. Set REGISTER_REQUIRED to false to turn it off. ---- */
const REGISTER_REQUIRED = true;
function normPhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.length === 10 && d[0] === "0") d = "27" + d.slice(1);
  return d;
}
const showPhone = (p) => (/^27\d{9}$/.test(p) ? "0" + p.slice(2) : p);
(function () {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.projectId || /PASTE/.test(cfg.apiKey || "")) return;   /* site not connected: no registration */
  const KEY = "ex017cust";
  let me = null;
  try { me = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { me = null; }
  const store = (c) => { me = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} };
  const fillCheckout = () => {
    if (!me) return;
    const n = $("#cName"), p = $("#cPhone");
    if (n && !n.value) n.value = me.name;
    if (p && !p.value) p.value = showPhone(me.phone);
  };
  /* send to the owner; "permission-denied" just means this number is already on the list */
  const send = (c) => new Promise((resolve) => {
    const t = setTimeout(() => resolve("slow"), 12000);
    let tries = 0;
    const go = () => {   /* orders.js loads a moment after this file, so wait for it */
      if (!window.exOrders || !window.exOrders.registerCustomer) { if (++tries > 40) { clearTimeout(t); resolve("fail"); } else setTimeout(go, 250); return; }
      window.exOrders.registerCustomer({ name: c.name, phone: c.phone, email: c.email }).then(
        () => { clearTimeout(t); resolve("ok"); },
        (e) => { clearTimeout(t); resolve(e && e.code === "permission-denied" ? "ok" : "fail"); });
    };
    go();
  });
  if (me && me.name && me.phone) {
    fillCheckout();
    if (me.pending) window.addEventListener("load", () => send(me).then((r) => { if (r === "ok") { delete me.pending; store(me); } }));
    return;
  }
  if (!REGISTER_REQUIRED) return;

  const g = document.createElement("div");
  g.id = "regGate"; g.className = "reggate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true"); g.setAttribute("aria-labelledby", "regTitle");
  g.innerHTML =
    '<div class="reg-card">' +
      '<img class="reg-logo" src="images/logo-white.png" alt="The Exclusives 017">' +
      '<h2 id="regTitle">Welcome</h2>' +
      '<p class="reg-sub">Register once and ordering is quicker every time. It takes 20 seconds.</p>' +
      '<form id="logForm" novalidate hidden>' +
        '<label for="logPhone">Phone / WhatsApp number</label><input id="logPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="e.g. 082 123 4567">' +
        '<label for="logEmail">Email address</label><input id="logEmail" type="email" autocomplete="email" maxlength="120" placeholder="The email you registered with">' +
        '<p class="reg-err" id="logErr" role="alert"></p>' +
        '<button class="reg-btn" id="logBtn" type="submit">Log in &amp; continue</button>' +
        '<button class="reg-alt" id="toReg" type="button">New here? Register</button>' +
      '</form>' +
      '<form id="regForm" novalidate>' +
        '<label for="regName">Your name</label><input id="regName" type="text" autocomplete="name" maxlength="80" placeholder="e.g. Thabo Mokoena">' +
        '<label for="regPhone">Phone / WhatsApp number</label><input id="regPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="e.g. 082 123 4567">' +
        '<label for="regEmail">Email address</label><input id="regEmail" type="email" autocomplete="email" maxlength="120" placeholder="e.g. thabo@gmail.com">' +
        '<label class="reg-ok"><input id="regOk" type="checkbox"> <span>I agree that The Exclusives 017 may keep these details and contact me about my orders. <a href="policies.html?v=4#privacy" target="_blank" rel="noopener">Privacy</a></span></label>' +
        '<p class="reg-err" id="regErr" role="alert"></p>' +
        '<button class="reg-btn" id="regBtn" type="submit">Register &amp; continue</button>' +
        '<button class="reg-alt" id="toLog" type="button">Already registered? Log in</button>' +
      '</form>' +
    '</div>';
  document.body.appendChild(g);
  document.documentElement.classList.add("reg-lock");
  setTimeout(() => { try { $("#regName").focus(); } catch (e) {} }, 100);

  const mode = (login) => {
    $("#logForm").hidden = !login; $("#regForm").hidden = login;
    $("#regTitle").textContent = login ? "Welcome back" : "Welcome";
    g.querySelector(".reg-sub").textContent = login ? "Log in with the phone number and email you registered with." : "Register once and ordering is quicker every time. It takes 20 seconds.";
    try { (login ? $("#logPhone") : $("#regName")).focus(); } catch (e) {}
  };
  if (/[?&]mode=login/.test(location.search)) mode(true);
  $("#toLog").onclick = () => mode(true);
  $("#toReg").onclick = () => mode(false);
  $("#logForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const err = $("#logErr"), btn = $("#logBtn");
    const phone = normPhone($("#logPhone").value), email = $("#logEmail").value.trim();
    if (phone.length < 9 || phone.length > 15) { err.textContent = "Please type the phone number you registered with."; $("#logPhone").focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "Please type the email you registered with."; $("#logEmail").focus(); return; }
    err.textContent = ""; btn.disabled = true; btn.textContent = "Checking...";
    let tries = 0, found = null, ok = false;
    while (tries++ < 30) {
      if (window.exOrders && window.exOrders.findCustomer) {
        try { found = await Promise.race([window.exOrders.findCustomer(phone, email), new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 10000))]); ok = true; } catch (e) { ok = false; }
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    btn.disabled = false; btn.textContent = "Log in & continue";
    if (!ok) { err.textContent = "We could not check right now. Check your internet and try again."; return; }
    if (!found) { err.textContent = "We could not find that phone number and email together. Check them, or tap Register below."; return; }
    const c = { name: found.name || "Customer", phone: phone, email: email };
    store(c); fillCheckout();
    g.remove(); document.documentElement.classList.remove("reg-lock");
    toast("Welcome back, " + c.name.split(" ")[0] + "!");
  });
  $("#regForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const err = $("#regErr"), btn = $("#regBtn");
    const name = $("#regName").value.trim().replace(/\s+/g, " ");
    const phone = normPhone($("#regPhone").value);
    const email = $("#regEmail").value.trim();
    const bad = (m, id) => { err.textContent = m; if (id) $(id).focus(); };
    if (name.length < 2) return bad("Please type your name.", "#regName");
    if (phone.length < 9 || phone.length > 15) return bad("Please type a phone number we can reach, for example 082 123 4567.", "#regPhone");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad("Please type a valid email address, for example name@gmail.com.", "#regEmail");
    if (!$("#regOk").checked) return bad("Please tick the box to agree.", "#regOk");
    err.textContent = ""; btn.disabled = true; btn.textContent = "Saving...";
    const c = { name: name, phone: phone, email: email };
    const r = await send(c);
    if (r !== "ok") c.pending = true;     /* could not reach the server: keep going, we try again next time */
    store(c); fillCheckout();
    g.remove(); document.documentElement.classList.remove("reg-lock");
    toast("Welcome, " + name.split(" ")[0] + "!");
  });
})();


/* ---- Tip (optional thank-you added to the order) ---- */
var tipSync;
(function () {
  const anchor = $("#cName") && $("#cName").closest(".field"); if (!anchor) return;
  const f = document.createElement("div"); f.className = "field tipbox"; f.id = "tipBox";
  f.innerHTML = '<label>Add a tip for our team? (optional)</label><div class="tipchips">' +
    [0, 5, 10, 20].map((v) => '<button type="button" data-t="' + v + '">' + (v ? "R" + v : "No tip") + "</button>").join("") +
    '<button type="button" data-t="x">Other</button></div>' +
    '<input id="tipOther" type="number" inputmode="numeric" min="1" max="500" placeholder="Amount in Rand, e.g. 15" hidden>' +
    '<p class="tiny" id="tipNote">A thank-you if you loved the service. It is added to your total.</p>';
  anchor.before(f);
  let other = false;
  tipSync = function () {
    f.querySelectorAll("[data-t]").forEach((b) => {
      const on = b.dataset.t === "x" ? other : (!other && +b.dataset.t === TIP.v);
      b.classList.toggle("on", on);
    });
    const o = $("#tipOther"); o.hidden = !other; if (!other) o.value = "";
    $("#tipNote").textContent = TIP.v > 0 ? "Thank you! R" + TIP.v + " tip added to your total." : "A thank-you if you loved the service. It is added to your total.";
    if (typeof renderCart === "function") renderCart();
  };
  f.addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    if (b.dataset.t === "x") { other = true; TIP.v = 0; tipSync(); $("#tipOther").focus(); return; }
    other = false; TIP.v = +b.dataset.t; tipSync();
  });
  $("#tipOther").addEventListener("input", (e) => {
    let v = parseInt(e.target.value, 10); if (!(v > 0)) v = 0; v = Math.min(v, 500); TIP.v = v;
    $("#tipNote").textContent = v > 0 ? "Thank you! R" + v + " tip added to your total." : "A thank-you if you loved the service. It is added to your total.";
    renderCart();
  });
  const origReset = TIP.reset;
  TIP.reset = function () { other = false; origReset.call(this); };
  tipSync();
})();


/* ---- Promo video: loads and plays only when on screen ---- */
(function () {
  const v = $("#promoVid"), snd = $("#promoSnd"); if (!v) return;
  let loaded = false;
  function load() { if (loaded) return; loaded = true; const s = v.querySelector("source"); s.src = s.dataset.src; v.load(); }
  function play() { load(); const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) play(); else v.pause(); }), { threshold: 0.4 }).observe(v);
  } else { play(); }
  snd.onclick = () => { v.muted = !v.muted; snd.innerHTML = v.muted ? "&#128263; Tap for sound" : "&#128266; Sound on"; if (!v.muted) play(); };
  v.addEventListener("click", () => { v.paused ? play() : v.pause(); });
})();
