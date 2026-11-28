# Admin Powers, Manual Booking CRUD, and Login Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement full manual seat reservation/editing/deletion powers in Admin, exclude admin accounts from revenue totals, add forgot/change password flows on login directing to developer, and add password reset & 1-click user impersonation for admins.

**Architecture:** 
- Exclude coordinator and admin phone numbers/roles from financial revenue and balance aggregations in stats and payments APIs so commercial revenue only counts paying students.
- Build a dedicated manual reservation modal, edit modal, and delete button in Admin Bookings and Buses pages with auto seat allocation and bus sync.
- Add an interactive "Forgot / Change Password" modal in DualAuthCard directing users to WhatsApp developer helpline (+91 7017936338).
- Provide admin password reset for any user and a secure impersonation endpoint (`/api/admin/impersonate`) to log into any user's session with 1 click.

**Architecture Diagram:**
```mermaid
graph TD
    Admin[Expedition Coordinator / Super Admin] -->|1-Click Manual Booking| BookingsAPI[Admin Bookings API]
    Admin -->|Edit / Delete Reservation| BookingsAPI
    BookingsAPI -->|Sync Seat Status & Roster| DB[(PostgreSQL Database)]
    Admin -->|Reset Password / Impersonate| UserControlAPI[Admin Users API]
    UserControlAPI -->|Issue User JWT Session| UserSession[Customer Session Cookie]
    Visitor[Website Visitor] -->|Forgot Password Dialog| WhatsAppDev[WhatsApp Developer Helpline: 7017936338]
    FinancialStats[Dashboard & Financial Reports] -->|Exclude Admin Bookings| CleanRevenue[Actual Student Revenue Metric]
```

**Tech Stack:** Next.js 14+ App Router, Prisma ORM, PostgreSQL, bcryptjs, TypeScript, Lucide Icons, Tailwind CSS.

---

## Global Constraints
- Admin bookings (Ayush Kaushik, Shrikant Thakur Rajawat, or accounts with role `ADMIN`/`SUPER_ADMIN`) must retain their allocated seats on the coach while counting ₹0 in commercial revenue.
- Manual bookings created in Admin must sync seat status (`BOOKED` vs `AVAILABLE`) in `BusSeat` table.
- Login forgot password dialog must direct to developer/coordinator at +91 7017936338.
- 1-click impersonation must only be accessible to authenticated admins.

---

### Task 1: Exclude Admin & Staff Bookings from Revenue Calculations

**Files:**
- Modify: `src/app/api/admin/dashboard/stats/route.ts`
- Modify: `src/app/admin/payments/page.tsx`

- [ ] **Step 1: Identify admin accounts in dashboard stats**
Extract admin phone numbers (`9368287947`, `7017936338`, etc.) and admin user IDs. In revenue calculation (`totalDepositsCollected`, `totalRevenue`, `outstandingBalances`), filter out bookings where `b.primaryPhone` matches admin phones, `b.notes` contains `ADMIN` or `Allocated`, or user has admin role.

- [ ] **Step 2: Verify stats calculation excludes admin revenue**
Run `node -e "fetch('http://localhost:3000/api/admin/dashboard/stats')"` or equivalent test script to verify revenue reflects strictly student bookings.

- [ ] **Step 3: Update payments ledger in `src/app/admin/payments/page.tsx`**
Display an `Admin / Staff Pass (₹0 Commercial)` badge next to admin bookings so finance coordinators see them clearly distinguished from paying students.

---

### Task 2: Admin Manual Booking & Full Reservation CRUD API

**Files:**
- Modify: `src/app/api/admin/bookings/route.ts`
- Create / Modify: `src/app/api/admin/bookings/[id]/route.ts`

- [ ] **Step 1: Implement manual reservation POST endpoint in `src/app/api/admin/bookings/route.ts`**
Accepts:
- `fullName`: Passenger name
- `phone`: Mobile number
- `email`: Email address
- `busId`: Selected bus ID
- `seatNumber`: Selected seat (e.g. `L5`, `R4`)
- `isStaffAllocation`: Boolean (if true, amount = 0, paymentStatus = PAID, notes = "Staff Allocation")
- `reservationAmount`: Advance deposit
- `remainingBalance`: Balance due at gate
- Creates `Booking`, creates `Traveller`, and updates `BusSeat` to status `BOOKED`.

- [ ] **Step 2: Implement PATCH endpoint in `src/app/api/admin/bookings/[id]/route.ts`**
Allows updating:
- Passenger name, phone, email, gender, rollNumber
- Assigned seat number (frees old seat, marks new seat as `BOOKED`)
- Assigned bus
- Booking status (`CONFIRMED`, `CANCELLED`)
- Payment status (`PAID`, `PENDING`, `FAILED`)
- Notes

- [ ] **Step 3: Implement DELETE endpoint in `src/app/api/admin/bookings/[id]/route.ts`**
Releases assigned seat back to `AVAILABLE`, deletes child records (travellers, tickets, payments, seatBookings), and deletes the booking record.

---

### Task 3: Admin Manual Reservation, Edit Modal, and Delete Actions in UI

**Files:**
- Modify: `src/app/admin/bookings/page.tsx`
- Modify: `src/app/admin/buses/page.tsx`

- [ ] **Step 1: Add `+ Manual Reservation` button and modal to `src/app/admin/bookings/page.tsx`**
Includes form fields:
- Name, Phone, Email
- Bus selection dropdown
- Seat selection dropdown (showing only `AVAILABLE` seats on the selected bus)
- Toggle: "Student Booking (Paid)" vs "Staff Complimentary (₹0 Revenue)"
- Submits to `POST /api/admin/bookings`.

- [ ] **Step 2: Add Edit and Delete buttons to Booking records**
In table and detail view:
- Edit button opens `EditBookingModal` pre-populated with current details.
- Delete button prompts confirmation, calls `DELETE /api/admin/bookings/[id]`, frees the seat, and refreshes the table.

- [ ] **Step 3: Add Quick Reserve action in Fleet & Seats (`/admin/buses`)**
Clicking any `AVAILABLE` seat allows 1-click "Assign Seat to Passenger" opening the reservation dialog pre-filled with that seat number.

---

### Task 4: Login Page "Forgot / Change Password" Modal & Developer Link

**Files:**
- Modify: `src/components/auth/DualAuthCard.tsx`
- Modify: `src/app/login/page.tsx`

- [ ] **Step 1: Add "Forgot or Change Password?" button in `DualAuthCard.tsx`**
In `SIGN_IN` mode, place a visible button below password field.

- [ ] **Step 2: Create Forgot Password Modal**
When clicked, opens an Alpine-styled modal:
- Title: **"Forgot or Change Password"**
- Explanation: *"To change or reset your password, contact the Lead Developer & Expedition Coordinator on WhatsApp (+91 7017936338) or call directly."*
- 1-Click WhatsApp Button:
  `https://wa.me/917017936338?text=Hi%20Lead%20Developer%20/%20Coordinator!%20I%20need%20help%20changing%20my%20Himalayan%20Escape%20password.`
- Also an in-app form to submit phone/email to trigger admin dispatch alert.

---

### Task 5: Admin Password Reset & 1-Click "Login as User" Impersonation

**Files:**
- Modify: `src/app/api/admin/users/route.ts`
- Create: `src/app/api/admin/impersonate/route.ts`
- Modify: `src/app/admin/users/page.tsx`

- [ ] **Step 1: Create `src/app/api/admin/impersonate/route.ts`**
Verifies admin session. Accepts `targetUserId`. Signs a JWT user session token for that customer, sets the `user_session` cookie, and returns `{ success: true, redirectUrl: '/my-booking' }`.

- [ ] **Step 2: Add Password Reset action in `src/app/api/admin/users/route.ts`**
Accepts `newPassword`, hashes with `bcrypt.hash(newPassword, 10)`, and updates `user.passwordHash`.

- [ ] **Step 3: Add "Change Password" and "Login as User" actions in `src/app/admin/users/page.tsx`**
On each user card/row:
- **Set Password** button: opens input to set a new password directly.
- **Login as User** button: opens a new tab and immediately logs the admin in as that user so they can view tickets, bookings, and dashboard from that user's view.

---

### Task 6: Type Verification, Regression Testing & Deployment

**Files:**
- All modified files

- [ ] **Step 1: Run TypeScript compiler check**
`node ./node_modules/typescript/bin/tsc --noEmit`
Verify 0 errors.

- [ ] **Step 2: Commit and push to `origin main`**
`git add -A && git commit -m "feat: manual reservation crud, revenue admin exclusion, login forgot password, and admin impersonation" && git push origin main`
Verify deployment on Vercel.
