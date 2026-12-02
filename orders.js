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

  function makeRef() {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const r = new Uint8Array(5); crypto.getRandomValues(r);
    return "EX-" + Array.from(r, (n) => A[n % A.length]).join("");
  }

  window.exOrders = {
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
          items: (o.items || []).slice(0, 40).map(function (i) { return { n: String(i.n).slice(0, 100), q: i.q | 0, c: i.c | 0 }; }),
          total: o.total | 0,
          site: o.site === "bakery" ? "bakery" : "eats",
          status: "new"
        });
      } catch (e) { done = Promise.reject(e); }
      return { ref: ref, done: done };
    }
  };
})();
