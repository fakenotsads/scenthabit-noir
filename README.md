# ScentHabit Noir

Dark premium perfume decant shop for Sad — Next.js (App Router) + MongoDB Atlas, hosted on Vercel.

- 58 real products (Afnan / Armaf / Lattafa / Rasasi), 3/5/10/15/30ml decant prices in taka, seeded automatically on first run.
- Homepage, dedicated `/shop` (search, brand/category filters, sort), product pages, cart, checkout (login required, cart preserved), order tracking, profile with My Orders.
- Register: name + **username (required, unique)** + phone + password. Login: **phone/username + password only**, Remember me = 30 days.
- Admin at `/admin`: dashboard stats, new-order badge, orders newest first, status change with "Are you sure?" warning, **cancelled orders are locked forever (cannot be reverted)**, invoice/packing-slip print, abandoned carts with WhatsApp follow-up, product price/stock management, coupons (seeded `NOIR10` = 10% off), delivery/WhatsApp settings.
- Cash on Delivery: Dhaka ৳70 / outside ৳130, free over ৳3,000. WhatsApp 01610844204.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Value |
|---|---|
| `MONGODB_URI` | Owner's MongoDB Atlas URI, pasted by the owner himself, e.g. `mongodb+srv://scenthabit:<db_password>@scenthabit.xiurfqp.mongodb.net/scenthabit-noir?retryWrites=true&w=majority` |
| `ADMIN_PHONE` | `01610844204` |
| `ADMIN_PASSWORD` | Owner chooses and types it himself in Vercel (never in chat/code). Admin login: phone `01610844204` or username `admin` + this password. |
| `SESSION_SECRET` | Any long random string (owner generates/pastes in Vercel). |

Atlas prerequisites (already done): free M0 cluster `scenthabit` (Mumbai), database user `scenthabit`, Network Access `0.0.0.0/0` allowed (needed for Vercel serverless).

## Deploy on Vercel

1. Push this folder to a GitHub repo (e.g. `fakenotsads/scenthabit-noir`).
2. Vercel → Add New Project → import the repo. Framework preset: Next.js (auto-detected), root directory `./`, default build command.
3. Add the 4 environment variables above (Production + Preview).
4. Deploy. First visit seeds the 58 products, `NOIR10` coupon and settings into MongoDB automatically.
5. Open `/admin`, login with `01610844204` + `ADMIN_PASSWORD`, set real stock ml per product (seeded placeholder: 300ml each).

## Local development

```sh
npm install
npm run dev
```

Without `MONGODB_URI`, the app uses a local JSON fallback store (`data/local-store.json`, gitignored) and logs which mode is active — dev/testing only, never for production.
Set a test admin password locally: `ADMIN_PASSWORD=test1234 npm run dev`.
