# Amar Odhikar (আমার অধিকার)
SDG 10.2. Live: https://amar-odhikar.vercel.app

**Domain B — SDG 10: Reduced Inequalities · Target 10.2** (social, economic & political inclusion of all, irrespective of age, sex, disability, race, ethnicity, origin, religion or economic status).

## Setup
1. `git clone https://github.com/prosun25/Amar-Odhikar.git`
2. `cd Amar-Odhikar`
3. `npm install`
4. Copy `.env.example` to `.env.local` and fill in values
5. `npm run dev`

## Demo Credentials
See https://amar-odhikar.vercel.app/docs

| Role | Email | Password |
|---|---|---|
| Admin | `admin@amarodhikar.demo` | `admin123` |
| Volunteer | `volunteer@amarodhikar.demo` | `volunteer123` |
| Citizen | `citizen@amarodhikar.demo` | `citizen123` |

## Testing (sample data only)
1. `/check`: choose `"Rural Elderly Widow (64)"`. Expected: `4 matching programmes (Old Age Allowance, Widow & Husband-Deserted Women Allowance, Food Friendly Programme, Government Free Legal Aid) and ৳8,400/year estimated direct cash support`
2. `/report`: submit a made-up report. Expected: `AO-XXXXXX` code
3. `/track`: enter the code. Expected: status `"Submitted"`
4. Sign in as volunteer (`volunteer@amarodhikar.demo` / `volunteer123`), update the status, track again

## Third-party and AI Disclosure
- **Libraries/services:** Next.js 16, React 19, TypeScript, Tailwind CSS, Lucide React, Mongoose (MongoDB Atlas), bcryptjs, jose (JWT), Cloudinary Upload API, Google Fonts (Inter, Hind Siliguri), Browser Web Speech API, Vercel
- **AI tools:** Google Antigravity (Claude and Gemini models), Nano Banana image generator
- **AI contributed:** Assisted with UI component scaffolding, bilingual copy drafting, Next.js API route handlers, automated test cases, and generating the four illustrative images in `public/images/`
- **Team built:** Domain B (SDG 10.2) problem selection and civic workflow design, Bangladesh social-safety-net programme selection and FY 2026-27 allowance rule verification, MongoDB Atlas and Cloudinary configuration, role-based privacy rules, testing, and Vercel deployment
- **Images:** Four AI-generated illustrative images stored locally in `public/images/` (`hero-community.jpg`, `story-disability.jpg`, `story-teaworker.jpg`, `legal-aid-desk.jpg`); UI icons from `lucide-react`

## Limitations
- Citizen stories are illustrative.
- Allowance data is indicative.
- No direct submission to government portals.
- Sample reports and sample help-centre entries appear only when `DEMO_MODE=true`.

---

## Problem
Many eligible elderly people, persons with disabilities, widows, Hijra, Dalit, Bede and tea-garden families in Bangladesh never receive the social-protection benefits they're entitled to. They don't know the programmes exist, can't understand the criteria, or face bribery/discrimination when applying.

## Solution & Working Features
- **Eligibility Checker (`/check`)** – 4-step bilingual wizard + 1-click sample citizen persona presets, live match counter, audio read-aloud summary, and printable document checklist.
- **Benefits Directory (`/schemes` & `/schemes/[id]`)** – searchable/filterable programmes backed by MongoDB (`/api/schemes`) with category counts, synced bookmarking (`/api/saved`), and official application steps.
- **Know Your Rights (`/rights`)** – plain-language guide to Constitutional rights (Art. 15(d), 27, 28), Disability Rights Act 2013, Legal Aid Act 2000, zero-bribe red flags, 4-step action playbook, and interactive FAQ.
- **Report Discrimination (`/report`)** – anonymous-by-default reporting persisted via `/api/reports` with photo evidence upload (`/api/upload` via Cloudinary / MongoDB) and a private tracking ID (`AO-XXXXXX`).
- **Track Report (`/track`)** – live 4-stage timeline (`Submitted` → `Under Review` → `Referred` → `Resolved`) via `/api/reports/[id]`.
- **Help Centres (`/help`)** – District Legal Aid (NLASO 16430), Social Services, One-Stop Crisis Centres, NGOs (`/api/helpcenters`) + 1-tap emergency hotlines.
- **JWT Role Auth & Dashboards (`/login`, `/dashboard`, `/admin`)** – `bcryptjs` password hashing + `jose` HTTP-only JWT session cookies for Citizen, Volunteer, and Admin roles.
- **Public Documentation (`/docs`)** – live system status, domain alignment, pre-created judge demo credentials, system setup, AI/third-party disclosure, and declared limitations.

## Tech Stack
- **Frontend:** React 19, Next.js 16 App Router, Tailwind CSS, Lucide Icons, Web Speech API
- **Backend:** Next.js Route Handlers (`/api/*`), JWT (`jose` HTTP-only cookies), `bcryptjs`
- **Database & Media:** MongoDB Atlas + Mongoose (`Users`, `Reports`, `Schemes`, `HelpCenters` with automatic first-run seeding), Cloudinary REST Upload API

## Accounts
- **Administrator:** created on first start from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters).
- **Volunteers:** the administrator adds and removes them in `/admin`.
- **Citizens:** register at `/login`. Everyone can change their password at `/account`.
- There is no "forgot password" email. To recover the administrator, set a new `ADMIN_EMAIL` and `ADMIN_PASSWORD` and redeploy.

## Demo mode (hackathon judging only)
Set `DEMO_MODE=true` to enable the public demo logins and sample data. Never use it with real reports: anyone can sign in. Demo staff cannot see reporter names or phone numbers.

## Where the figures come from (checked 31 December 2026, FY 2026-27)
- [Old age allowance](https://dss.gov.bd/pages/static-pages/old-age-allowance-46bea6-6922dcb2933eb65569e11974): ৳700, income up to ৳45,000
- [Widow allowance](https://dss.gov.bd/pages/static-pages/allowance-for-the-widow-and-husband-deserted-e986e5-6922de9e933eb65569e1c133): ৳700, income up to ৳45,000
- [Disability allowance](https://dss.gov.bd/pages/static-pages/6922e03c933eb65569e261fc) and [budget rates](https://bdnews24.com/bangladesh/18677f7d11cc): ৳900 to ৳1,000, stipends, mother and child ৳850
- **Not confirmed from an official page:** income limits for disability, mother and child, VWB and Food Friendly; the tea-worker amount; Hijra and Bede age rules.

## Deploy on Vercel
1. Push this folder to a GitHub repository (`.env.local` is ignored by git).
2. Import the repository at vercel.com.
3. Add every variable from `.env.example` under Settings → Environment Variables, with freshly generated secrets.
4. In MongoDB Atlas → Network Access, allow Vercel to connect.
5. Deploy, then sign in with your administrator email and add volunteers and verified help centres.

## Tests
Needs Node.js 22.6+ and a local **throwaway** MongoDB.
```bash
npm run build
MONGODB_URI=mongodb://127.0.0.1:27017 npm test
```
