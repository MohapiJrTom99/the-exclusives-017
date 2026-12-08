# The Exclusives 017

Website and ordering app for **The Exclusives 017**, a food and bakery business in Kwa-Thema, Springs.

Live site: https://theexclusives017.co.za

## What it does

**For customers**
- Eats menu (kotas, chicken, wraps, drinks), weekend wings and fries special, meat platters
- Add to cart, optional tip, pay online or pay when collecting
- Register once, then log in with phone and email
- Events: see upcoming events, tap Interested or Going, buy tickets
- Photo gallery, promo video, short feedback survey
- Bakery page with its own menu
- Policies page (delivery, privacy, refunds)
- Installs like an app on a phone (PWA)

**For the owner (`admin.html`, login required)**
- Live orders with a phone alert, and a Mark as paid button
- Stock: set quantities and mark items sold out
- Customers list
- Feedback results
- Events: add, edit and remove events, see who is interested

## How it is built

A static site with no build step, hosted on GitHub Pages. Orders, stock, customers, feedback and events are stored in Firebase (Firestore and Email/Password sign-in). Access is controlled by the Firestore security rules.

| File | Purpose |
| --- | --- |
| `index.html` | Main page (eats menu, specials, gallery, events, contact) |
| `bakery.html`, `bakery.css`, `bakery.js` | Bakery page |
| `policies.html` | Policies |
| `admin.html` | Owner dashboard |
| `app.js` | Menu items and prices (edit here to change the menu) |
| `common.js` | Cart, menu, header, slideshow, survey, registration and log in |
| `orders.js` | Firebase orders, customers, events and feedback |
| `events.js` | Events sheet |
| `style.css` | Styles |
| `firebase-config.js` | Firebase project settings |
| `sw.js`, `*.webmanifest` | Offline cache and app install |
| `images/`, `video/` | Photos and videos |

## Changing things

- **Prices and items:** edit the lists at the top of `app.js` (prices are in rands).
- **Phone number and settings:** top of `common.js`.
- **Photos and videos:** put the file in `images/` and reference it in `index.html` (gallery) or `app.js` (menu sections).
- After changing `style.css`, `common.js` or `app.js`, raise the `?v=` number on its link in `index.html` and `bakery.html` so phones load the new version.

## Publishing

```
git add .
git commit -m "Describe the change"
git push
```

GitHub Pages updates in about 2 minutes. Refresh the page, or fully reopen the browser, to see it.

To undo the last change: `git revert HEAD --no-edit`, then `git push`.

## Security notes

- Never put passwords or GitHub tokens in this repository.
- The Firebase config in `firebase-config.js` is meant to be public. The Firestore rules protect the data, and only the owner account can read orders and manage the admin.

## Contact

The Exclusives 017, Kwa-Thema, Springs.
