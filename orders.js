/* The Exclusives 017 - saves each order to the owner's order list (customer side).
   Safe by design: if anything fails, the WhatsApp order still goes through. */
(function () {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.projectId || /PASTE/.test(cfg.apiKey || "") || !window.firebase) return;
  let db;
  try { firebase.initializeApp(cfg); db = firebase.firestore(); } catch (e) { return; }

  /* stock: items the owner has marked "Sold out" */
  try {
    db.collection("stock").doc("status").onSnapshot(function (s) {
      var qty = (s.exists && s.data().qty) || {};
      window.exStock = new Map(Object.keys(qty).map(function (k) { return [k, qty[k]]; }));
      window.dispatchEvent(new Event("ex-stock"));
    }, function () {});
  } catch (e) {}

  /* open / closed switch from the owner */
  try {
    db.collection("settings").doc("store").onSnapshot(function (s) {
      var d = (s.exists && s.data()) || {};
      window.exStoreInfo = { open: d.open !== false, message: typeof d.message === "string" ? d.message.slice(0, 200) : "" };
      window.dispatchEvent(new Event("ex-store"));
    }, function () {});
  } catch (e) {}

  function makeRef() {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const r = new Uint8Array(5); crypto.getRandomValues(r);
    return "EX-" + Array.from(r, (n) => A[n % A.length]).join("");
  }

  var sent = {};
  function notify(o, ref) {
    var topic = window.NTFY_TOPIC;
    if (!topic || sent[ref]) return;
    sent[ref] = 1;
    try {
      var n = (o.items || []).reduce(function (a, i) { return a + (i.q | 0); }, 0);
      var rands = "R" + ((o.total | 0) / 100).toFixed(2);
      fetch("https://ntfy.sh/" + encodeURIComponent(topic), {
        method: "POST",
        keepalive: true,
        headers: {
          "Title": "New order " + ref,
          "Priority": "high",
          "Tags": "shopping_cart",
          "Click": location.origin + "/admin.html"
        },
        body: rands + " - " + (o.mode === "Delivery" ? "Delivery" : "Collection") + " - " + n + (n === 1 ? " item" : " items") + (o.site === "bakery" ? " - Bakery" : " - Eats") + (o.payMethod === "collect" ? (o.mode === "Delivery" ? " - PAYS CASH ON DELIVERY" : " - PAYS AT COLLECTION") : " - Pay online")
      }).catch(function () {});
    } catch (e) {}
  }

  window.exOrders = {
    notify: notify,
    /* saves a customer who registered; the phone number is the record's id, so the same person is only listed once */
    /* log-in key: a fingerprint of phone + email, so a returning customer can log in on any browser */
    keyId: function (phone, email) {
      var txt = new TextEncoder().encode("ex017login|" + String(phone).replace(/\D/g, "") + "|" + String(email).trim().toLowerCase());
      return crypto.subtle.digest("SHA-256", txt).then(function (b) {
        return Array.from(new Uint8Array(b)).slice(0, 20).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    },
    findCustomer: function (phone, email) {
      return window.exOrders.keyId(phone, email).then(function (id) {
        return db.collection("customerKeys").doc(id).get().then(function (s) { return s.exists ? { name: String(s.data().name || "") } : null; });
      });
    },
    registerCustomer: function (c) {
      try {
        window.exOrders.keyId(c.phone, c.email).then(function (id) {
          db.collection("customerKeys").doc(id).set({ name: String(c.name || "").slice(0, 80), createdAt: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {});
        });
        return db.collection("customers").doc(String(c.phone)).set({
          name: String(c.name || "").slice(0, 80),
          phone: String(c.phone || "").slice(0, 15),
          email: String(c.email || "").slice(0, 120),
          consent: true,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (e) { return Promise.reject(e); }
    },
    /* ---- events: list, who is coming, and "interested / going" taps ---- */
    watchEvents: function (cb) {
      try { return db.collection("events").onSnapshot(function (s) { cb(s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })); }, function () { cb(null); }); } catch (e) { cb(null); return function () {}; }
    },
    watchGoers: function (eventId, cb) {
      try { return db.collection("eventGoers").where("eventId", "==", eventId).onSnapshot(function (s) { cb(s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })); }, function () {}); } catch (e) { return function () {}; }
    },
    goerId: function (eventId, phone) {
      var txt = new TextEncoder().encode("ex017|" + eventId + "|" + phone);
      return crypto.subtle.digest("SHA-256", txt).then(function (b) {
        return eventId + "_" + Array.from(new Uint8Array(b)).slice(0, 10).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    },
    rsvp: function (eventId, me, status) {
      var T = firebase.firestore.FieldValue.serverTimestamp();
      var first = String(me.name || "").trim().split(/\s+/)[0].slice(0, 30) || "Guest";
      var phone = String(me.phone || "").replace(/\D/g, "").slice(0, 15);
      return window.exOrders.goerId(eventId, phone).then(function (gid) {
        var a = db.collection("eventGoers").doc(gid).set({ eventId: eventId, firstName: first, status: status, updatedAt: T }, { merge: true });
        var b = db.collection("eventLeads").doc(eventId + "_" + phone).set({ eventId: eventId, name: String(me.name || "").slice(0, 80), phone: phone, status: status, updatedAt: T }, { merge: true });
        return Promise.all([a, b]).then(function () { return gid; });
      });
    },
    /* saves a survey answer (anonymous unless the customer is registered) */
    saveFeedback: function (f) {
      try {
        var list = function (a) { return (a || []).slice(0, 10).map(function (x) { return String(x).slice(0, 40); }); };
        return db.collection("feedback").add({
          rating: Math.max(1, Math.min(5, f.rating | 0)),
          likes: list(f.likes),
          improve: list(f.improve),
          comment: String(f.comment || "").slice(0, 500),
          name: String(f.name || "").slice(0, 80),
          phone: String(f.phone || "").slice(0, 15),
          site: f.site === "bakery" ? "bakery" : "eats",
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (e) { return Promise.reject(e); }
    },
    /* saves the order; returns { ref, done } where done settles when our server has it */
    save: function (o, ref) {
      ref = ref || makeRef();
      var done;
      try {
        done = db.collection("orders").doc(ref).set({
          ref: ref,
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          name: String(o.name || "").slice(0, 80),
          phone: String(o.phone || "").slice(0, 30),
          mode: o.mode === "Delivery" ? "Delivery" : "Collection",
          address: String(o.address || "").slice(0, 200),
          note: String(o.note || "").slice(0, 300),
          items: (o.items || []).slice(0, 40).map(function (i) {
            var r = { n: String(i.n).slice(0, 100), q: i.q | 0, c: i.c | 0 };
            if (i.f === "Mild" || i.f === "Sweet Chilli" || i.f === "Hot") r.f = i.f;
            return r;
          }),
          total: o.total | 0,
          site: o.site === "bakery" ? "bakery" : "eats",
          payMethod: o.payMethod === "collect" ? "collect" : "online",
          paid: false,
          status: "new"
        });
      } catch (e) { done = Promise.reject(e); }
      done.then(function () { notify(o, ref); }, function () {});
      return { ref: ref, done: done };
    }
  };
})();
