/* Ask The Exclusives 017: quick answers from this site's own menu and FAQs */
(function () {
  var WA = (typeof WHATSAPP !== "undefined" ? WHATSAPP : "27829764508");
  var PH = (typeof PHONE_SHOW !== "undefined" ? PHONE_SHOW : "082 976 4508");
  var R = function (n) { return "R" + n; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };

  var KB = [
    { k: ["where", "located", "location", "address", "find you", "directions", "street"], a: "We are at <b>21514 Masibeni Street, Kwa-Thema, Springs</b>. <a target=\"_blank\" rel=\"noopener\" href=\"https://www.google.com/maps/search/?api=1&query=21514+Masibeni+Street+Kwa-Thema+Springs\">Open in Google Maps</a>" },
    { k: ["open", "hours", "time", "times", "close", "closing", "days", "today"], a: "We are open <b>Monday to Saturday</b>. The bakery starts in the early hours and kota orders open from around <b>11:00 am</b>. Please message us on WhatsApp to confirm today's times." },
    { k: ["deliver", "delivery", "bring", "drop"], a: "Yes, we deliver around <b>Kwa-Thema, Tsakane and Geluksdal</b>. The delivery fee depends on your address and we confirm it with you before you pay." },
    { k: ["pay", "payment", "card", "cash", "yoco", "eft", "qr"], a: "At checkout choose <b>Pay online</b> (Yoco), <b>Pay when I collect</b>, or <b>Pay cash on delivery</b> for delivery orders. For online payment use your order number as the reference. We only send payment links from our WhatsApp number and never ask for your card PIN." },
    { k: ["order", "how do i order", "place", "buy", "cart"], a: "Tap <b>Add</b> on any item, open your order with the cart button, type your name and phone number and tap <b>Place order</b>. We contact you to confirm." },
    { k: ["register", "login", "log in", "account", "sign"], a: "Register once with your name, phone number and email. Next time tap <b>Already registered? Log in</b> and use the same phone number and email." },
    { k: ["bakery", "bread", "scone", "cake", "tart", "biscuit", "bucket", "function"], a: "Our bakery makes fresh bread, scones, sponge cakes, jam tarts and oat biscuits, plus buckets for functions. <a href=\"bakery.html\">Visit the Bakery</a>. For big orders, tell us the date you need them." },
    { k: ["kota", "what is a kota"], a: "A kota is a hollowed-out loaf stacked with chips, egg, cheese, meat, fresh veg and sauces. Ours is built on egg-toasted bread. Kotas start from <b>R40</b>." },
    { k: ["tip"], a: "Yes, you can add an optional tip for the team when you open your order." },
    { k: ["event", "events", "ticket", "tickets", "party", "social"], a: "Tap the three lines at the top and choose <b>Events</b> to see what is coming. You can tap Interested or Going and buy tickets online." },
    { k: ["wrong", "complaint", "refund", "problem", "missing", "cold"], a: "We are sorry. Message us on WhatsApp straight away with a photo and your order details and we will sort it out. See our <a href=\"policies.html#refund\">Refunds &amp; Complaints</a> policy." },
    { k: ["contact", "phone", "call", "whatsapp", "number", "email"], a: "Call or WhatsApp <b>" + PH + "</b>, or email <a href=\"mailto:theexclusives017@gmail.com\">theexclusives017@gmail.com</a>." },
    { k: ["wing", "wings"], a: "__SPECIAL__" },
    { k: ["platter", "feast", "braai", "steak", "wors"], a: "__PLATTERS__" },
    { k: ["menu", "eat", "food", "have", "sell", "serve"], a: "__MENU__" }
  ];

  var STOP = { the: 1, and: 1, for: 1, you: 1, your: 1, much: 1, does: 1, cost: 1, price: 1, how: 1, what: 1, are: 1, with: 1, can: 1, get: 1, any: 1, have: 1, there: 1 };
  function words(s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean); }

  function menuSummary() {
    if (typeof MENU === "undefined") return "Please tap <b>Browse the menu</b> to see everything.";
    return "We sell: " + MENU.filter(function (c) { return c.items && c.items.length; }).map(function (c) {
      var m = Math.min.apply(null, c.items.map(function (i) { return i.p; }));
      return "<b>" + esc(c.cat) + "</b> (from " + R(m) + ")";
    }).join(", ") + ". Also weekend wings specials and meat platters. Tap <b>Browse the menu</b> to order.";
  }
  function specialText() {
    if (typeof SPECIAL === "undefined") return "";
    return "Weekend special: " + SPECIAL.map(function (s) { return esc(s.n) + " " + R(s.p); }).join(", ") + ".";
  }
  function platterText() {
    if (typeof PLATTERS === "undefined") return "";
    return "Meat platters: " + PLATTERS.map(function (p) { return "<b>" + esc(p.n) + "</b> " + R(p.p) + " (" + esc(p.inc.join(", ")) + ")"; }).join("; ") + ".";
  }

  function menuMatch(q) {
    if (typeof MENU === "undefined") return null;
    var qw = words(q).filter(function (w) { return (w.length > 2 || /^\d+$/.test(w)) && !STOP[w]; });
    if (!qw.length) return null;
    var all = [];
    MENU.forEach(function (c) { (c.items || []).forEach(function (i) { all.push({ n: i.n, p: i.p, d: i.d, c: c.cat }); }); });
    if (typeof SPECIAL !== "undefined") SPECIAL.forEach(function (i) { if (!all.some(function (x) { return x.n === i.n; })) all.push({ n: i.n, p: i.p, c: "Weekend special" }); });
    var scored = all.map(function (it) {
      var iw = words(it.n + " " + it.c), s = 0;
      qw.forEach(function (w) { if (iw.some(function (x) { return x === w || (w.length > 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0)); })) s++; });
      return { it: it, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    if (!scored.length) return null;
    var top = scored[0].s;
    var best = scored.filter(function (x) { return x.s === top; }).slice(0, 5);
    return best.map(function (x) { return "<b>" + esc(x.it.n) + "</b> " + R(x.it.p) + (x.it.d ? " (" + esc(x.it.d) + ")" : ""); }).join("<br>");
  }

  function answer(q) {
    var qw = " " + words(q).join(" ") + " ", best = null, bs = 0;
    KB.forEach(function (e) {
      var s = 0; e.k.forEach(function (k) { if (qw.indexOf(" " + k + " ") > -1) s += k.indexOf(" ") > -1 ? 2 : 1; });
      if (s > bs) { bs = s; best = e; }
    });
    var priceQ = /price|cost|how much|r\d|rand/i.test(q);
    var mm = menuMatch(q);
    if (mm && (priceQ || bs < 2)) return mm + "<br><small>Tap <b>Browse the menu</b> to add it to your order.</small>";
    if (best) {
      if (best.a === "__SPECIAL__") return specialText() + " Weekend special, tap Browse the menu to order.";
      if (best.a === "__PLATTERS__") return platterText();
      if (best.a === "__MENU__") return menuSummary();
      return best.a;
    }
    if (mm) return mm;
    return "I am not sure about that one. Try the questions above, or <a target=\"_blank\" rel=\"noopener\" href=\"https://wa.me/" + WA + "\">message us on WhatsApp</a> and we will help.";
  }

  var Q = ["What is on the menu?", "Where are you located?", "What are your opening hours?", "Do you deliver?", "How do I pay?", "How much are wings?", "What is a kota?", "Do you have a bakery?"];

  var css = document.createElement("style");
  css.textContent =
    ".ask-fab{position:fixed;right:12px;bottom:84px;z-index:55;display:flex;align-items:center;gap:10px;background:#111;color:#fff;border:0;border-radius:999px;padding:8px 18px 8px 8px;font:700 .95rem Fredoka,Montserrat,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.4);cursor:pointer}" +
    ".ask-fab i{width:40px;height:40px;border-radius:50%;background:#e10600;display:grid;place-items:center;font:400 1.25rem Anton,sans-serif;font-style:normal}" +
    "@media(min-width:901px){.ask-fab{bottom:22px;right:22px}}" +
    ".reg-lock .ask-fab{display:none}" +
    ".ask-wrap{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
    ".ask-wrap[hidden]{display:none}" +
    ".ask{background:#fff;color:#111;width:100%;max-width:520px;max-height:92vh;border-radius:26px 26px 0 0;padding:20px 18px 14px;display:flex;flex-direction:column;font-family:Fredoka,Montserrat,sans-serif}" +
    "@media(min-width:700px){.ask-wrap{align-items:center}.ask{border-radius:26px}}" +
    ".ask-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}" +
    ".ask small.k{color:#e10600;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:.72rem}" +
    ".ask h2{font:400 1.7rem Anton,sans-serif;margin:2px 0 4px}" +
    ".ask-x{width:40px;height:40px;border-radius:50%;border:1px solid #ddd;background:#fff;font-size:1.1rem;cursor:pointer;flex:none}" +
    ".ask p.s{color:#555;font-size:.92rem;margin:0 0 10px}" +
    ".ask-log{flex:1;min-height:120px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:4px 0 10px}" +
    ".ask-q{align-self:flex-end;background:#e10600;color:#fff;border-radius:16px 16px 4px 16px;padding:9px 14px;max-width:85%}" +
    ".ask-a{align-self:flex-start;background:#f3f3f3;border-radius:16px 16px 16px 4px;padding:10px 14px;max-width:92%;font-weight:500;line-height:1.4}" +
    ".ask-a a{color:#c00;font-weight:700}" +
    ".ask-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}" +
    ".ask-chips button{border:1px solid #ddd;background:#fff;border-radius:999px;padding:9px 14px;font:500 .88rem Fredoka,sans-serif;cursor:pointer}" +
    ".ask-chips button:hover{border-color:#e10600}" +
    ".ask form{display:flex;gap:8px;border-top:1px solid #eee;padding-top:10px}" +
    ".ask input{flex:1;min-width:0;border:1px solid #ccc;border-radius:999px;padding:12px 16px;font:500 1rem Fredoka,sans-serif}" +
    ".ask form button{border:0;background:#e10600;color:#fff;font:700 1rem Fredoka,sans-serif;border-radius:999px;padding:0 22px;cursor:pointer}" +
    ".ask-foot{display:flex;justify-content:space-between;gap:10px;padding-top:10px;font-weight:700;font-size:.9rem}" +
    ".ask-foot a{color:#a00000;text-decoration:none}" +
    ".ask-note{color:#777;font-size:.78rem;margin-top:6px}";
  document.head.appendChild(css);

  var fab = document.createElement("button");
  fab.className = "ask-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Ask The Exclusives 017");
  fab.innerHTML = "<i>E</i><span>Ask Exclusives 017</span>";
  var wrap = document.createElement("div");
  wrap.className = "ask-wrap"; wrap.hidden = true;
  wrap.innerHTML =
    '<div class="ask" role="dialog" aria-modal="true" aria-label="Ask The Exclusives 017">' +
    '<div class="ask-top"><div><small class="k">The Exclusives 017</small><h2>What can we help you find?</h2></div><button class="ask-x" type="button" aria-label="Close">&times;</button></div>' +
    '<p class="s">Ask about our menu, prices, delivery, payment and opening hours. For a problem with an order, message us on WhatsApp. Please keep personal details out of this chat.</p>' +
    '<div class="ask-log" id="askLog" aria-live="polite"></div>' +
    '<div class="ask-chips" id="askChips"></div>' +
    '<form id="askForm"><input id="askIn" type="text" maxlength="140" placeholder="Ask about the menu or FAQs" aria-label="Your question" autocomplete="off"><button>Ask</button></form>' +
    '<div class="ask-note">Menu and general questions only</div>' +
    '<div class="ask-foot"><a target="_blank" rel="noopener" href="https://wa.me/' + WA + '">Contact the team</a><a href="#menu" id="askMenu">Browse the menu &rarr;</a></div></div>';
  document.body.appendChild(fab); document.body.appendChild(wrap);

  var log = wrap.querySelector("#askLog"), chips = wrap.querySelector("#askChips"), inp = wrap.querySelector("#askIn");
  Q.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q; b.onclick = function () { ask(q); }; chips.appendChild(b); });
  function add(cls, html) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function ask(q) { q = q.trim(); if (!q) return; add("ask-q", esc(q)); add("ask-a", answer(q)); inp.value = ""; chips.style.display = "none"; }
  function open() { wrap.hidden = false; try { inp.focus(); } catch (e) {} }
  function close() { wrap.hidden = true; }
  fab.onclick = open;
  wrap.querySelector(".ask-x").onclick = close;
  wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  wrap.querySelector("#askMenu").onclick = close;
  wrap.querySelector("#askForm").onsubmit = function (e) { e.preventDefault(); ask(inp.value); };
  window.exAsk = { ask: ask, answer: answer };
})();
