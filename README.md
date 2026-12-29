# VendorSaathi — Street Vendor Digital Registry & Support Portal

A warm, friendly, neo-brutalist civic-tech web app for Indian cities (seeded with Bengaluru localities: **Jayanagar**, **Banashankari**, **KR Market**, **Malleswaram**, and **Indiranagar**). VendorSaathi pairs playful illustrated 3D-styled street carts (thelas) with printable QR Vendor ID cards, PM SVANidhi & welfare eligibility checks, live grievance tracking, and an admin approval dashboard—all running locally with SQLite & Prisma.

---

## Architecture Overview

```text
┌────────────────────────────────────────────────────────────────┐
│                  Next.js App Router (Frontend)                 │
│  /  Landing & 3D ID Preview    /register  3-Step Wizard        │
│  /directory  Search & Filters  /schemes   Eligibility Hub      │
│  /grievances  Public Ledger    /admin     Authority Console    │
└──────────────────────────────┬─────────────────────────────────┘
                               │  JSON / REST (Zod-validated)
┌──────────────────────────────▼─────────────────────────────────┐
│                Next.js Route Handlers (/api/*)                 │
│  /api/stats  •  /api/vendors  •  /api/vendors/[id]             │
│  /api/schemes  •  /api/grievances  •  /api/grievances/[id]     │
└──────────────────────────────┬─────────────────────────────────┘
                               │  Prisma ORM
┌──────────────────────────────▼─────────────────────────────────┐
│                     SQLite (prisma/dev.db)                     │
│  Vendor  •  Scheme  •  Grievance                               │
└────────────────────────────────────────────────────────────────┘
```

### Tech Stack
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (`#0B0F19` obsidian showcase, `#F8FAFC` high-contrast surface, `#F59E0B` saffron/amber accent, `#10B981` emerald verified)
- **Visual System**: Warm cream paper (`#FFF9EE`), deep espresso ink (`#1F1A17`), crisp `2px` borders with offset sticker drop-shadows (`4px 4px 0 #1F1A17`), Marigold (`#FFB800`), Mint Green (`#10B981`), Terracotta (`#E85D04`), and Sky Blue (`#3B82F6`)
- **Typography**: `Bricolage Grotesque`, `Inter`, `JetBrains Mono` (via `next/font/google`)
- **Motion & Illustrations**: Custom layered CSS 3D / SVG Indian thela illustrations with morphing category carts, gently rolling wheels, swaying lanterns, rising steam puffs, and `framer-motion` spring physics
- **Icons**: `lucide-react`
- **Database**: SQLite + Prisma ORM (`prisma/schema.prisma` + `prisma/seed.ts`)
- **Validation**: `zod`

---

## Database Schema Summary

| Model | Key Fields | Notes |
| --- | --- | --- |
| `Vendor` | `vendorCode` (`VND-BLR-2026-XXX`), `fullName`, `phone`, `aadhaarLast4`, `stallName`, `category`, `zone`, `landmark`, `operatingHours`, `yearsActive`, `status` (`PENDING` / `VERIFIED` / `REJECTED`), `svanidhiEligible`, `fssaiRegistered` | Indexed on `zone`, `category`, `status`. Aadhaar stores masked last 4 digits only. |
| `Scheme` | `slug`, `title`, `shortTitle`, `ministry`, `benefitHeadline`, `maxBenefit`, `category`, `documents` (JSON), `questions` (JSON), `officialUrl` | Powers the Schemes Hub & interactive 3-question eligibility checker. |
| `Grievance` | `ticketCode` (`GRV-XXX`), `vendorName`, `vendorCode`, `vendorId`, `zone`, `category`, `description`, `status` (`OPEN` / `IN_REVIEW` / `RESOLVED`), `resolutionNote` | Optional relation to `Vendor` when a matching Vendor ID is supplied. |

Seed script (`prisma/seed.ts`) loads **8 realistic Bengaluru street vendors**, **4 government schemes**, and **3 sample grievances** idempotently via `upsert`.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/stats` | Live DB impact counters and per-zone vendor counts |
| `GET` | `/api/vendors` | List vendors (supports `?search=&category=&zone=&status=`) |
| `POST` | `/api/vendors` | Validate & register vendor, generating unique `VND-BLR-2026-XXX` code |
| `GET` | `/api/vendors/[id]` | Fetch single vendor by database `id` or `vendorCode` |
| `PATCH` | `/api/vendors/[id]` | Update status (`VERIFIED`, `REJECTED`, `PENDING`) or details |
| `DELETE` | `/api/vendors/[id]` | Remove vendor record |
| `GET` | `/api/grievances` | List grievances (supports `?status=&category=&search=`) |
| `POST` | `/api/grievances` | Submit grievance, generating unique `GRV-XXX` ticket code |
| `GET` | `/api/grievances/[id]` | Fetch single grievance by `id` or `ticketCode` |
| `PATCH` | `/api/grievances/[id]` | Update grievance status (`OPEN` / `IN_REVIEW` / `RESOLVED`) & `resolutionNote` |
| `GET` | `/api/schemes` | List active government schemes with parsed eligibility questions & checklists |

All write endpoints validate request bodies with **Zod** and return structured `400` / `404` / `500` JSON responses.

---

## 3-Step Local Setup

```bash
# 1. Install dependencies & configure environment
cp .env.example .env
npm install

# 2. Initialize SQLite database & seed Bengaluru sample data
npm run db:setup

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Useful Scripts
- `npm run db:setup` — Generates Prisma Client, pushes schema to `prisma/dev.db`, and runs `prisma/seed.ts`
- `npm run db:seed` — Re-runs the idempotent seed script
- `npm run build` — Compiles production Next.js bundle
- `npm run start` — Serves the production build
- `npm run lint` — Runs ESLint checks

---

## Key Features
- **Interactive 3D Digital Vendor ID Card**: Mouse-tracking tilt, cursor-following metallic holographic sheen, and click-to-flip QR verification back with print-friendly layout (`Print / Save ID`).
- **Multilingual Toggle (`EN | हिं | ಕನ್ನಡ`)**: Live navigation and hero copy switching in English, Hindi, and Kannada.
- **Multi-Step Registration**: Guided 3-step form with inline Zod validation and real-time 3D card preview.
- **Live Vendor Directory**: Real-time search, category/zone filter pills, Verified-only toggle, and modal ID inspector.
- **Schemes Eligibility Hub**: 3-question interactive screening modal with instant verdict and document checklist.
- **Transparent Grievance Ledger**: Public ticket tracking from `Open` → `In Review` → `Resolved`.
- **Authority Dashboard (`/admin`)**: Instant vendor Approve/Reject and grievance status updates persisted to SQLite.

---

> Note: This application uses synthetic demonstration data seeded locally for civic-tech prototyping and is not an official BBMP or Government of India portal.
