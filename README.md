# Rentora — Modern P2P Equipment & Item Rental Marketplace

Rentora is a modern peer-to-peer (P2P) physical equipment rental marketplace where users can discover, list, and rent high-value physical equipment (cinema cameras, aerial drones, overlanding gear, pro woodworking tools, and sound systems) with **Pre-Authorized Security Deposit Holds**, **2-Way Verified Reputation Badges**, and a **6-Stage Handover Lifecycle Tracker** with condition photo check-in.

---

## 🌟 Tech Stack & Architecture

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons
- **Backend & Database:** Next.js Server Actions & API Routes with Prisma ORM (SQLite for instant zero-hassle local dev; switchable to PostgreSQL / Supabase)
- **Payments & Security Holds:** Stripe Connect Express payouts + Stripe Payment Intent pre-authorization holds for refundable security deposits (`capture_method: manual`)
- **Condition Inspections:** Timestamped photo handover verification for check-in and check-out to eliminate deposit disputes
- **Messaging:** Real-time contextual in-app chat tied directly to active bookings and listings
- **Admin Center:** Comprehensive dispute arbitration portal with side-by-side visual photo comparison and GMV analytics
- **Currency:** Indian Rupee (`₹` INR) with affordable, realistic daily and weekly rates

---

## 🚀 Key Features

### 1. Dual-Role User Profiles & Identity Verification
- Users can seamlessly switch between **Renter** and **Owner (Lender)** roles via the role-switcher toolbar.
- Verification badges for Government ID, Phone, and Email verification.
- Two-way peer reviews and ratings.

### 2. High-Value Equipment Listings & Discovery (120+ Rentals)
- 120+ curated, production-ready rentals across 5 core categories:
  - **Photography & Video** (Sony FX3, Canon R5 C, RED Komodo, G-Master lenses, Aputure lighting)
  - **Drone & Tech** (DJI Mavic 3 Pro, Inspire 3, Avata 2, Apple Vision Pro, Quest 3, 3D printers)
  - **Camping & Outdoors** (Yakima & iKamper rooftop tents, Oru kayaks, Jackery & EcoFlow stations)
  - **Power Tools** (DeWalt miter/table saws, Festool track saws, Hilti jackhammers, pressure washers)
  - **Party Supplies & Audio** (JBL PartyBox 1000, Pioneer CDJ-3000 rigs, QSC K12.2 speakers, laser projectors)
- Interactive discovery filters:
  - Keyword search across title, description, and tags
  - Dynamic category pills with live inventory count badges
  - Indian metro hubs (Bengaluru, Mumbai, Delhi NCR, Hyderabad, Pune, Chennai)
  - Date window availability picker
  - Daily rate slider (₹200 to ₹4,000/day)
  - Pagination controls ("Load 24 More Items" & "Show All 120 Gear")

### 3. Interactive Rental Calculator & Pre-Authorization Checkout
- Dynamic live pricing calculator:
  - Duration days calculation
  - Rental fee with automatic weekly discount application (~30% off)
  - Platform service fee (10%)
  - Refundable security deposit hold breakdown
- Stripe Connect card checkout with deposit pre-authorization explanation.

### 4. 6-Stage Reservation Lifecycle Tracker
1. **Request Pending:** Renter authorizes payment and deposit; owner receives 24-hr countdown.
2. **Confirmed:** Owner accepts booking.
3. **Handover / Check-in:** Renter and owner verify condition and upload pickup photos.
4. **Active:** Equipment is currently in use in the field.
5. **Return / Check-out:** Owner inspects condition upon return.
6. **Settled:** Payout released to owner's Stripe Connect Express account; deposit hold voided and released to renter.

### 5. In-App Messaging
- Real-time conversation threads tied directly to equipment and bookings for seamless logistics and pickup coordination.

### 6. Dispute Arbitration & Admin Center
- Admin dispute resolution center featuring:
  - Side-by-side visual comparison of Check-in photos vs Return damage photos
  - Financial arbitration actions: Rule in Lender Favor, Dismiss Claim & Refund Renter, or 50/50 Split Settlement
  - Platform Gross Merchandise Value (GMV) and protected deposit metrics

---

## 🛠️ Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Initialize database
npm run db:push
npm run db:seed

# 3. Start development server
npm run dev

# Or build and run production server
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) or [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser.
