# 🍱 DabbaSwap

**Your extra dabba is someone's dinner.**

🌐 **Live demo:** https://navaneetkamble.github.io/dabbaswap/

## Demo reel



https://github.com/user-attachments/assets/6d1793b5-400d-4707-be9a-3868a174860f



DabbaSwap is a web application for hostel and PG students who regularly have extra food — home food packed by family, an untouched paid mess meal, bakery leftovers, or sweets from home — while another student nearby is skipping a meal.

Instead of another AI chatbot, expense tracker, or to-do list, DabbaSwap solves a small, real, everyday campus problem: **food that already exists should find a person before it finds a dustbin.**

## Problem statement

Design and build a complete web application that helps hostel/PG students share or swap extra food before it spoils, with expiry awareness, dietary and allergen information, fair claiming, and a simple reputation system.

## Features

- **Live rescue board** sorted by expiry by default, because a dosa waits for nobody
- **Post an extra dabba** with category, servings, diet, spice level, allergens, pickup location, and expiry time
- **Three ways to move food**
  - Free — first come, first served
  - Swap — exchange one meal for another
  - Credits — a fairness wallet that prevents one person from claiming everything
- **Claim, cancel, and pickup confirmation** with credit refunds on cancellation
- **Search and filters** by keyword, diet, listing type, availability, and sort order
- **Dashboard statistics** for available servings, expiring listings, rescued meals, and estimated food waste prevented
- **Karma leaderboard** for campus food rescuers
- **Activity history** for claims, swaps, pickups, and new listings
- **Input validation and empty states** for a safer, clearer user experience
- **Responsive UI** for phones, tablets, and desktops
- **Local persistence** with `localStorage`, so demo data survives page refreshes

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS

No backend or API key is required for this version. Listings, credits, karma, and activity are stored locally in the browser, which makes the project easy to run and demonstrate.

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm

### Installation

```bash
git clone https://github.com/navaneetkamble/dabbaswap.git
cd dabbaswap
npm install
```

### Environment variables

Copy the example file if you want to customise the public display name:

```bash
cp .env.example .env.local
```

Available variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_APP_NAME` | Application name shown in the header/footer | `DabbaSwap` |
| `VITE_CAMPUS_NAME` | Campus label shown under the app name | `Your Campus, Bengaluru` |

> Never put secrets in `VITE_` variables. Vite exposes them to the browser.

### Run locally

```bash
npm run dev
```

Then open the local URL printed by Vite, usually `http://localhost:5173`.

### Production build

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

## Project structure

```text
dabbaswap/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ListingCard.tsx
│   │   └── ListingForm.tsx
│   ├── data/
│   │   └── seed.ts
│   ├── lib/
│   │   └── format.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

## How fairness credits work

Every student starts with credits. Claiming a credit-priced dabba spends credits, cancelling refunds them, and completing a pickup earns karma. In a production version, sharing food and completing swaps would also earn credits, creating a loop where frequent claimers are encouraged to become frequent sharers.

## Future improvements

- Student login with college email verification
- Real-time listings shared across devices
- Hostel/block-based notifications for food expiring soon
- Pickup codes to confirm handover
- Ratings for freshness and reliability
- Admin moderation and food-safety reporting
- Integration with mess menus so untouched meals can be listed in one tap

## License

This project was built for learning and campus demonstration purposes.
