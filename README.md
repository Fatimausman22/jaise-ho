# Jaise Ho — Inclusive Fashion E-Commerce Platform (Pakistan)

**Tagline:** *Style, in every size.*  
**Market:** Pakistan · **Currency:** Pakistani Rupees (`PKR`, displayed as `Rs. 2,499`) · **Payments:** Cash on Delivery (COD) with gateway-ready architecture.

Jaise Ho is a full-stack, responsive e-commerce MVP built for an affordable, trend-led, size-inclusive Pakistani clothing brand offering **Western Wear** and **Festive Wear** for **women and men**, with transparent size charts starting at **23 inches chest onwards**.

---

## Tech Stack (Free-First)

| Layer | Technology | Version / Notes |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript | `next@^15.3.3`, `react@^19.1.0`, `typescript@^5.8.3` |
| Styling | Tailwind CSS v4 | `tailwindcss@^4.1.8` |
| Animation | Motion for React (`motion/react`) | `motion@^12.12.1` (respects `prefers-reduced-motion`) |
| Icons | Lucide React | `lucide-react@^0.511.0` |
| Validation | Zod | `zod@^3.25.28` |
| Database (Local Dev) | Built-in Node SQLite (`node:sqlite`, WAL mode) | Zero external setup required locally |
| Database (Production) | Supabase Free (PostgreSQL + RLS + Storage) | Full SQL migrations & RLS in `supabase/migrations/` |
| Testing | Vitest + End-to-End HTTP/Browser Smoke Tests | `vitest@^3.1.4` |

---

## Features Built

- **Storefront & Catalogue:** Editorial homepage, `/shop`, `/shop/women`, `/shop/men`, `/category/western-wear`, `/category/festive-wear`, `/product/[slug]`, search, URL-shareable filters (gender, category, product type, size, colour, fabric, PKR price range, in-stock, sort).
- **Inclusive Fit System (`/size-guide`):** Chest measurements starting at **23 inches onwards** (enforced at the database level via `CHECK (chest_in >= 23.0)`), inches/centimetres toggle, explicit finished-garment vs. body measurement convention flag, how-to-measure guide, and a voluntary non-stored measurement matcher (zero weight questions).
- **Cart, COD Checkout & Order Tracking:** Guest & logged-in carts, automatic cart merge on login, strict server-side price and stock recalculation, transactional stock decrement, unique order numbers (`JH-YYYYMMDD-XXXXXX`), Cash on Delivery (PKR), and verified order tracking (`/track-order` requires order number + phone/email).
- **Try Before You Pay:** Eligibility-based request workflow at checkout with city/area checks, mandatory policy acknowledgment, and full admin review (`requested`, `approved`, `unavailable`, `completed`, `declined`) with audit notes.
- **Customer Accounts (`/login`, `/register`, `/forgot-password`, `/account`):** `scrypt` salted password hashing, HttpOnly SameSite session cookies, saved addresses, order history, and wishlist.
- **Protected Admin Dashboard (`/admin/*`):** Server-side role verification (`role === 'admin'`) on every route and API, plus audit logging (`admin_audit_logs`). Manage products, variants, image uploads, inventory, orders, COD & Try Before You Pay statuses, categories, collaborations, FAQs, size charts, shipping fees, and policies.
- **Collaboration Programme (`/collaborate`):** Private submission workflow for brands, independent designers, artists, and creators with validated file uploads (JPG/PNG/WebP/PDF, max 5 MB), explicit rights/contact consent, admin review statuses, public credit name, and written licence tracking.
- **AI Customer-Support Assistant:** Floating accessible chat widget backed by live database FAQs, policies, and product stock/price lookup — works 100% free with zero API keys, never invents order statuses or stock, and supports an optional free-tier Gemini adapter (`AI_SUPPORT_PROVIDER=gemini`).
- **SEO & Accessibility:** Semantic HTML, skip-to-content link, visible focus states, WCAG-checked contrast, reduced-motion support, Open Graph tags, Product JSON-LD, `/sitemap.xml`, and `/robots.txt` (blocking indexing of `/admin`, `/account`, `/cart`, `/checkout`).

---

## Local Setup & Run Commands

### Prerequisites
- Node.js 22.5+ (tested on Node v26.14.0)
- npm 10+

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and set a strong `SESSION_SECRET`:
```bash
cp .env.example .env.local
```

### 3. Run database migrations and seed demo catalogue
```bash
npm run db:migrate
npm run db:seed
```

### 4. Create the first Admin account securely
Never hard-code or commit admin credentials. Create your admin account using environment variables:
```powershell
$env:ADMIN_SEED_EMAIL="admin@jaiseho.pk"
$env:ADMIN_SEED_PASSWORD="ChooseAStrongPassword123!"
$env:ADMIN_SEED_NAME="Jaise Ho Owner"
npm run admin:create
```

### 5. Start the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 6. Run checks, tests, and production build
```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

---

## Environment Variables Reference

See `.env.example` for the complete template:
- `NEXT_PUBLIC_APP_URL`: Canonical site URL (e.g. `https://jaiseho.pk` or `http://localhost:3000`).
- `DB_PROVIDER`: `sqlite` (local dev) or `supabase` (production PostgreSQL).
- `SQLITE_DB_PATH`: Path to local SQLite DB (default `./data/jaise-ho.db`).
- `SESSION_SECRET`: 32+ character random hex string for session HMAC signing.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: From [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API (never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser).
- `AI_SUPPORT_PROVIDER`: `local` (default, zero-cost DB engine) or `gemini` (optional Google AI Studio free tier with `GEMINI_API_KEY`).

---

## Supabase PostgreSQL Setup (Production)

1. Create a free project at [supabase.com](https://supabase.com).
2. Run the SQL migrations in order via the Supabase SQL Editor or CLI:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
3. Create Storage buckets `product-images` (public read, admin write) and `collaboration-uploads` (private, authenticated insert, admin read).
4. Configure environment variables on your hosting platform.

---

## Free-Tier Deployment & Commercial-Use Limits

> **Important:** Free tiers are never guaranteed unlimited or free forever. Verify current provider terms before commercial launch.

- **Hosting (Cloudflare Pages/Workers via `@opennextjs/cloudflare` or Render/Railway/Vercel):**
  - **Cloudflare Pages/Workers Free:** Generally permits commercial use; subject to daily worker request limits and CPU time caps.
  - **Vercel Hobby Free:** Strictly non-commercial; upgrade to Pro before commercial launch if using Vercel.
- **Supabase Free Tier:** Includes PostgreSQL (500 MB DB, 1 GB storage, 50K monthly active users). Free projects pause after 7 days of inactivity unless upgraded or kept active.
- **Google AI Studio Free Tier (Optional):** Subject to rate limits and data-use terms; the site's built-in database FAQ assistant works with zero external AI cost even if Gemini is disabled.

---

## Pre-Launch Owner Checklist

1. **Replace Demo Data:** All seeded products and sample reviews are clearly marked `Demo` / `Sample`. Replace with verified photography, real stock counts, and approved PKR prices.
2. **Confirm 23″ Size Convention:** In **Admin → FAQs & Size Charts**, confirm whether "23 inches onwards" represents flat garment chest width or full chest circumference before publishing live products.
3. **Courier Agreement for Try Before You Pay:** Confirm with your Pakistani courier partner (e.g. TCS, Leopards, PostEx, Trax) which cities allow open-parcel try-on, hygiene rules, wait window, and rejected-parcel return fees.
4. **Legal & Compliance Review:** Have draft Privacy Policy, Terms of Service, Returns Policy, and Collaboration Licensing Terms reviewed for Pakistan consumer protection, tax (FBR/NTN), and e-commerce requirements.
5. **Email Delivery:** Connect a free-tier transactional email provider or Supabase SMTP for automated password-reset emails and order notifications.
