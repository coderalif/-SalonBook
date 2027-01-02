# SalonBook - Client (Frontend Application)

SalonBook is an intuitive, modern, role-based salon appointment booking platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Stripe Checkout**. It enables clients to discover luxury beauty and wellness treatments, schedule appointments with conflict-free slot detection, and securely pay online, while offering administrators a complete dashboard for service management, appointment review, and customer moderation.

---

## 🔗 Project Links

- **Live Website:** [https://salonbooks.vercel.app](https://salonbooks.vercel.app) *(Alternate: [https://salon-book-omega.vercel.app](https://salon-book-omega.vercel.app))*
- **Backend API:** [https://salon-book-server-swart.vercel.app/api](https://salon-book-server-swart.vercel.app/api)
- **Client Repository:** [https://github.com/coderalif/-SalonBook](https://github.com/coderalif/-SalonBook)
- **Server Repository:** [https://github.com/coderalif/-SalonBook-server](https://github.com/coderalif/-SalonBook-server)

---

## 🌟 Key Features

### 👤 Customer Features
- **Public Service Catalog & AI Smart Finder:** Browse active salon services categorized by Haircut & Styling, Hair Coloring, Hair Treatment, Facial, Makeup, Manicure & Pedicure, and Spa & Massage, or ask the **AI Smart Finder** in natural language.
- **Floating AI Beauty Concierge:** Site-wide AI assistant grounded in live MongoDB services that recommends treatments by goal, duration, or budget with direct booking links.
- **Search & Filter:** Real-time search by service name, category filtering tabs, and price sorting (low to high, high to low).
- **Appointment Scheduling:** Book appointments on `/services/[id]` with conflict prevention for same-date and same-time slots.
- **Customer Dashboard & Payments:**
  - Overview with booking metrics (Total, Pending, Confirmed, Cancelled).
  - My Appointments list with live status indicators and direct Stripe Checkout.
  - Printable **Official Payment Receipts** modal for settled bookings and 1-click **Retry Payment** on cancelled checkouts.
  - Cancel pending bookings directly and manage profile with ImgBB upload.

### 🛡️ Administrator Features
- **Admin Dashboard & AI Business Insights:** Live analytics overview plus 1-click **AI Salon Business Insights** summarizing revenue, bottlenecks, and top-booked services.
- **Manage Services (CRUD + AI Writer):** Add new treatments with ImgBB photo upload, 1-click **AI Description Generator**, edit prices/duration, toggle active/inactive visibility, and delete services.
- **Manage Appointments:** Review all customer requests, confirm pending appointments, or cancel sessions.
- **User Moderation:** Audit registered customer accounts and toggle instant block/unblock access.
- **Audit-Safe Transactions & CSV Export:** View verified Stripe payments (`paid` and `failed`), filter/search records, and export formula-safe CSV ledgers.

---

## 🛠️ Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Notifications:** React Hot Toast
- **Payment Gateway:** Stripe Checkout Client
- **Image Hosting:** ImgBB API

---

## ⚙️ Required Environment Variables

Create a `.env.local` file in the root of the `client/` folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_IMGBB_API_KEY=...
NEXT_PUBLIC_GOOGLE_CLIENT_ID=...
```

*(Refer to `.env.example` for details. Never push secret credentials to GitHub.)*

---

## 💻 Local Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <client-repo-url>
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   ```bash
   cp .env.example .env.local
   # Update NEXT_PUBLIC_API_URL with your local or deployed backend URL
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for Production:**
   ```bash
   npm run build
   npm start
   ```

---

## 🔐 Demo Credentials

- **Customer Account (Public Demo):**
  - **Email:** `customer@example.com`
  - **Password:** `Customer@123`
- **Administrator Account:** Protected (Admin-only access configured via server environment variables).

---

## 👨‍💻 Author & Developer

- **Developer:** Alif (`coderalif`) — Full-Stack Web & AI Developer
- **Portfolio:** [https://alif-portfolio-two.vercel.app/](https://alif-portfolio-two.vercel.app/)
- **GitHub:** [https://github.com/coderalif](https://github.com/coderalif)
- **LinkedIn:** [https://www.linkedin.com/in/alif26/](https://www.linkedin.com/in/alif26/)
