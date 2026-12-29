# Milara — AI-Powered Relationship Intelligence Platform (MVP v1.0)

> **Where Trust Meets Compatibility.**  
> Self-contained interactive web application implementing Milara's **MEW™** website, **MRIS™** compatibility framework (**MVT™**, **MAP™**, **MBI™**, **MCM™**, **MCI™**, **MER™**, **MRL™**), member platform, **Admin Portal**, and live **Google Gemini API** integration—with zero npm installs required.

## Quick Start

```bash
cd /Users/bhargavi01/Desktop/Milara
python3 server.py
```

Open **http://127.0.0.1:8080** in your browser.

## Enabling Live Gemini AI

You can configure Gemini in either of two ways:

1. **Permanent local `.env` (Recommended)**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your key from Google AI Studio:
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.8-flash
   ```
   Restart `python3 server.py`.

2. **Browser Session UI**
   Click the **AI Fallback / Gemini Live** pill in the top navigation bar (or go to **Privacy & AI → Configure / Test Gemini API**). Keys pasted there stay strictly in your browser tab's `sessionStorage` and are proxied via `server.py` using the `X-Gemini-Key` header.

> **Graceful Fallback:** If no API key is configured yet, every AI feature (**MAP™ Interview**, **MER™ Match Brief**, **Profile Summary**, **Conversation Starters**) falls back transparently to deterministic **Local Advisory mode** so the entire app works immediately.

## What's Built

### Design System (Blended MEW-02 + Soft Coral)
- **Midnight Blue** `#0F172A`, **Emerald** `#10B981`, **Royal Violet** `#7C5CFF`, **Gold** `#D4AF37`, **Soft Coral** `#E76F51` (alerts/warnings), **Off-White** `#F8FAFC`
- Typography: `Manrope` (headings), `Inter` (body), `JetBrains Mono` (scores & IDs)
- Official Milara logo lockup (`milara-logo.png`, `milara-logo-dark.png`) and icon mark (`milara-mark.png`)

### MEW™ Public Website
- **Home** (dark hero, interactive 10D compatibility preview, MRIS™ architecture, comparison table, FAQ, waitlist signup)
- **Platform / How It Works** (8-stage journey mapped to MFA™ v1.0)
- **AI Compatibility Explorer** (live interactive 10-dimension MCM™ sliders + SVG radar)
- **Trust & Safety** (MEDS™ Vol 31 principles + 12 Corporate Constitution principles)
- **Pricing** (Free, Gold, Platinum, Elite Concierge with monthly/annual toggle)
- **About**, **Investors** (Year 1–3 projections & capital allocation), **Contact**, and **Legal modals** (Privacy, Terms, AI Transparency, Refund, Community Guidelines)

### Core Matchmaking Platform (`#/app/*`)
- **Auth & OTP Onboarding** (`#/auth/register`, `#/auth/login`) with explicit consent checkboxes
- **MCI™ Compatibility Dashboard** with search, city filter, NRI/L4/Shortlist chips, and minimum score slider
- **Match Detail & MER™ Brief** with 10-dimension SVG radar overlay, live Gemini analysis, and **MRL™** consented feedback
- **MAP™ Adaptive AI Interview** powered by Gemini API with live 10D dimension coverage and **MBI™** trait extraction
- **MVT™ Verification Center** (5 layered consent-tracked checks connected live to the Admin Queue)
- **Profile Editor** with Gemini AI summary polish
- **Secure Messaging** with Gemini conversation starters, Family View toggle, and safety/report modal
- **Notifications** & **Settings / Privacy** (granular toggles, JSON data export, reset demo)

### Enterprise Admin Portal (`#/admin`)
- KPI overview, growth bar charts, and subscription breakdown
- **Verification Officer Queue** (approving `USR-1001` updates Aarav's live MVT™ badge!)
- **Fraud & Content Moderation Queue** (handles duplicate photo hash flags & member reports)
- **User Directory** & **Immutable Audit Trail**

## Project Structure

```text
Milara/
├── server.py               # Python 3 stdlib server + JSON persistence + Gemini REST proxy
├── .env.example            # Environment variable template
├── data/
│   └── seed.json           # Seed profiles, admin queues, metrics, and audit logs
└── public/
    ├── index.html          # SPA shell
    ├── assets/
    │   ├── milara-logo.png       # Official light-surface logo lockup
    │   ├── milara-logo-dark.png  # Official dark-surface logo lockup
    │   └── milara-mark.png       # Cropped icon mark & favicon
    ├── css/
    │   └── styles.css      # Blended MEW-02 + Soft Coral design system
    └── js/
        ├── config.js       # MCM™ 10 dimensions, MRIS™, pricing, legal docs
        ├── charts.js       # Pure SVG radar, rings, bar & tier charts
        ├── store.js        # Local + server-synced state & MCM™ scoring engine
        ├── ai.js           # Live Gemini client + Local Advisory fallbacks
        ├── views-marketing.js
        ├── views-platform.js
        ├── views-admin.js
        └── app.js          # Hash router, modals, drawers & event controller
```

## Path to Production (Next.js + Node.js + PostgreSQL)
When you are ready to install Node.js and deploy to AWS/Cloudflare as outlined in the Business Proposal:
1. Port `public/css/styles.css` tokens into Tailwind config (`manrope`, `inter`, `jetbrains-mono`, blended hex tokens).
2. Migrate `server.py` `/api/ai/*` and `/api/state` routes into Next.js App Router API routes or a Node.js/Express service backed by PostgreSQL + Prisma.
3. Plug in real DigiLocker/Aadhaar masked KYC, liveness SDK, Razorpay billing, and SMS/Email OTP.
