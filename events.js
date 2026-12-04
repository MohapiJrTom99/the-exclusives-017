/* The Exclusives 017 - events sheet: past event, upcoming events, interested / going, tickets. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); };
  var PAST_STATIC = [{ id: "junkfest26", title: "Junk Fest", date: "2026-10-24", time: "12:00 till late", venue: "21517 Masibeni Str, Phase 2, Kwa-Thema", desc: "A day of great food, good drinks and even better vibes. Thank you to everyone who came!", image: "images/junk-fest-2026.jpg" }];
  var events = null, el = null, unsubs = [], goers = {}, mine = {};

  function today() { return new Date().toLocaleDateString("en-CA"); }
  function fmt(d) { try { return new Date(d + "T00:00:00").toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } }
  function me() { try { return JSON.parse(localStorage.getItem("ex017cust") || "null"); } catch (e) { return null; } }
  function say(t) { var x = $("#toast"); if (x) { x.textContent = t; x.classList.add("on"); setTimeout(function () { x.classList.remove("on"); }, 2600); } }

  function who(id) {
    var list = (goers[id] || []).filter(function (g) { return g.status === "going" || g.status === "interested"; });
    var going = list.filter(function (g) { return g.status === "going"; }), int = list.filter(function (g) { return g.status === "interested"; });
    var names = function (a) { var n = a.slice(0, 3).map(function (g) { return esc(g.firstName); }); return n.join(", ") + (a.length > 3 ? " and " + (a.length - 3) + " more" : ""); };
    var out = [];
    if (going.length) out.push("<b>" + names(going) + "</b> " + (going.length === 1 ? "is" : "are") + " going");
    if (int.length) out.push("<b>" + names(int) + "</b> " + (int.length === 1 ? "is" : "are") + " interested");
    return out.length ? out.join("<br>") : "Be the first to show interest.";
  }

  function upCard(e) {
    var st = mine[e.id] || "none";
    var ticket = e.tickets && e.price > 0;
    return '<article class="ev-card" data-id="' + esc(e.id) + '">' +
      (e.image ? '<img class="ev-img" src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy">' : "") +
      '<div class="ev-b"><span class="ev-tag soon">Coming up</span><h3>' + esc(e.title) + "</h3>" +
      '<p class="ev-meta">' + esc(fmt(e.date)) + (e.time ? " &bull; " + esc(e.time) : "") + "<br>" + esc(e.venue || "") + "</p>" +
      (e.desc ? '<p class="ev-d">' + esc(e.desc) + "</p>" : "") +
      '<p class="ev-who" data-who>' + who(e.id) + "</p>" +
      '<div class="ev-act"><button type="button" data-s="interested" class="' + (st === "interested" ? "on" : "") + '">&#11088; Interested</button>' +
      '<button type="button" data-s="going" class="' + (st === "going" ? "on" : "") + '">&#9989; I’m going</button></div>' +
      (ticket ? '<button type="button" class="btn btn-red ev-buy" data-buy>Buy ticket &bull; R' + (e.price | 0) + "</button>" : '<p class="ev-note">' + (e.tickets ? "Free entry" : "Tickets are not on sale yet.") + "</p>") +
      '<p class="ev-note">Your first name shows here when you tap Interested or Going.</p></div></article>';
  }
  function pastCard(e) {
    return '<article class="ev-card past">' + (e.image ? '<img class="ev-img" src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy">' : "") +
      '<div class="ev-b"><span class="ev-tag">Past event &bull; this has happened</span><h3>' + esc(e.title) + "</h3>" +
      '<p class="ev-meta">' + esc(fmt(e.date)) + (e.time ? " &bull; " + esc(e.time) : "") + "<br>" + esc(e.venue || "") + "</p>" +
      (e.desc ? '<p class="ev-d">' + esc(e.desc) + "</p>" : "") + "</div></article>";
  }

  function render() {
    if (!el) return;
    var t = today(), live = (events || []), up = live.filter(function (e) { return e.date >= t; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var past = live.filter(function (e) { return e.date < t; }).concat(PAST_STATIC).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var sc = el.querySelector(".ev-sheet"), y = sc ? sc.scrollTop : 0;
    el.innerHTML = '<div class="ev-sheet"><div class="ev-top"><h2>Events</h2><button class="ev-x" type="button" aria-label="Close">&times;</button></div>' +
      '<h4 class="ev-h">Coming up</h4>' +
      (up.length ? up.map(upCard).join("") : '<div class="ev-empty"><b>&#127881;</b><p>No event announced yet. The next one will show up right here. Follow us on Facebook and Instagram too.</p></div>') +
      '<h4 class="ev-h">Past events</h4>' + past.map(pastCard).join("") + "</div>";
    el.querySelector(".ev-sheet").scrollTop = y;
    up.forEach(function (e) {
      if (unsubs.indexOf(e.id) >= 0) return; unsubs.push(e.id);
      if (window.exOrders && window.exOrders.watchGoers) window.exOrders.watchGoers(e.id, function (list) { goers[e.id] = list; updWho(e.id); });
      var m = me(); if (m && m.phone && window.exOrders && window.exOrders.goerId) window.exOrders.goerId(e.id, String(m.phone).replace(/\D/g, "")).then(function (gid) { /* my status comes from the list below */ mine["_id_" + e.id] = gid; updWho(e.id); });
    });
  }
  function updWho(id) {
    var list = goers[id] || [], gid = mine["_id_" + id];
    var my = list.find(function (g) { return g.id === gid; });
    mine[id] = my ? my.status : "none";
    var card = el && el.querySelector('[data-id="' + id + '"]'); if (!card) return;
    var w = card.querySelector("[data-who]"); if (w) w.innerHTML = who(id);
    card.querySelectorAll("[data-s]").forEach(function (b) { b.classList.toggle("on", b.dataset.s === mine[id]); });
  }

  function open() {
    if (!el) {
      el = document.createElement("div"); el.className = "ev"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Events");
      document.body.appendChild(el);
      el.addEventListener("click", function (ev) {
        var t = ev.target;
        if (t.closest(".ev-x")) return close();
        var card = t.closest("[data-id]"); if (!card) return;
        var id = card.dataset.id, m = me();
        if (!m || !m.phone) { say("Please register first (open the menu page again)."); return; }
        var e = (events || []).find(function (x) { return x.id === id; }); if (!e) return;
        if (t.closest("[data-buy]")) {
          if (typeof window.addToCart === "function") { window.addToCart("🎟 " + e.title + " ticket", e.price); say("Ticket added. Choose Collection and pay online."); close(); }
          return;
        }
        var b = t.closest("[data-s]"); if (!b) return;
        var next = mine[id] === b.dataset.s ? "none" : b.dataset.s;
        mine[id] = next; updWho(id);
        if (!window.exOrders || !window.exOrders.rsvp) { say("Could not save right now."); return; }
        window.exOrders.rsvp(id, m, next).then(function () { say(next === "none" ? "Removed" : next === "going" ? "See you there, " + String(m.name).split(" ")[0] + "!" : "Thanks! We will keep you posted."); }, function () { say("Could not save. Check your internet."); });
      });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
      if (window.exOrders && window.exOrders.watchEvents) window.exOrders.watchEvents(function (list) { events = list || []; render(); });
      else events = [];
    }
    render(); el.classList.add("on"); document.body.classList.add("ev-open");
  }
  function close() { if (el) el.classList.remove("on"); document.body.classList.remove("ev-open"); }
  window.exEvents = open;

  document.addEventListener("click", function (e) { if (e.target.closest("[data-events]")) { e.preventDefault(); open(); } });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && ev.target.matches && ev.target.matches("[data-events]")) open(); });
  if (location.hash === "#events") setTimeout(open, 600);
})();
