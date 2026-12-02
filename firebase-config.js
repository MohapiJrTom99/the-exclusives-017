/* The Exclusives 017 - online order list settings (from Firebase).
   These settings are public by design. The database rules keep the orders private. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCXBUT2C_2RNRs-hTHd0jtieZqczESEPFo",
  authDomain: "exclusives-017.firebaseapp.com",
  projectId: "exclusives-017",
  storageBucket: "exclusives-017.firebasestorage.app",
  messagingSenderId: "47094582925",
  appId: "1:47094582925:web:a3e1a23a44a3152b0f9cc4"
};

/* Phone alerts: the owner installs the free "ntfy" app and subscribes to this name.
   Alerts only contain the order reference, total and type (no customer details). */
window.NTFY_TOPIC = "ex017-u5mpe8z5yjbpwekf";
