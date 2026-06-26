# Jira Backlog: Legacy System Modernization

**Epic:** Legacy System Modernization
**Epic ID:** LIB-1
**Description:** Migrate the legacy C++ console-based library management system to a modern, scalable MERN stack web application with an interactive dashboard and automated fine calculation.

---

## 📌 Story 1: Setup Modern MERN Stack Infrastructure
**Jira ID:** LIB-2
**Priority:** High
**Story Points:** 5
**Dependencies:** None

**Description:** As a developer, I need to configure the foundational Node.js/Express backend and React/Vite frontend so that subsequent features can be built on a robust architecture.
**Acceptance Criteria:**
- Backend server runs on port 5000 using TypeScript.
- MongoDB connection is successfully established.
- Frontend Vite server runs on port 5173 using React, TypeScript, and Tailwind CSS v4.
**Technical Notes:** Use `mongoose` for database models. Configure `axios` for API requests.

### Test Cases
**Test ID:** TC-LIB2-1
**Linked Story:** LIB-2
**Preconditions:** Node.js and MongoDB installed locally.
**Test Steps:** 
1. Run `npm run dev` in backend directory.
2. Run `npm run dev` in frontend directory.
**Expected Results:** Backend logs "MongoDB Connected", frontend opens at localhost:5173 without errors.
**Priority:** High

---

## 📌 Story 2: Implement Secure Administrator Authentication
**Jira ID:** LIB-3
**Priority:** High
**Story Points:** 3
**Dependencies:** LIB-2

**Description:** As a system administrator, I need to log in securely so that unauthorized users cannot access the library dashboard.
**Acceptance Criteria:**
- The system auto-seeds an `admin123@gmail.com` account on the first attempt if empty.
- Passwords must be hashed.
- Login provides a JWT token for session management.
**Technical Notes:** Use `jsonwebtoken` and `bcryptjs`. Implement `protect` middleware.

### Test Cases
**Test ID:** TC-LIB3-1
**Linked Story:** LIB-3
**Preconditions:** Backend is running, database is empty.
**Test Steps:** 
1. Post credentials to `/api/auth/login`.
2. Access a protected route without a token.
3. Access a protected route with the received token.
**Expected Results:** Login succeeds returning a JWT. Unauthenticated requests return 401. Authenticated requests succeed.
**Priority:** High

---

## 📌 Story 3: Build Book Management CRUD
**Jira ID:** LIB-4
**Priority:** Medium
**Story Points:** 5
**Dependencies:** LIB-3

**Description:** As a librarian, I need to add, update, view, and delete books so I can manage the library's catalog.
**Acceptance Criteria:**
- RESTful endpoints for GET, POST, PUT, DELETE `/api/books`.
- Auto-incrementing `bookId` matching legacy behavior.
- Frontend table displays books with available vs total copies.
**Technical Notes:** React Hook Form and Zod for frontend validation.

### Test Cases
**Test ID:** TC-LIB4-1
**Linked Story:** LIB-4
**Preconditions:** Logged in as Admin.
**Test Steps:** 
1. Submit the "Add New Book" form with valid details.
2. Verify the book appears in the data table.
3. Click delete on the newly added book.
**Expected Results:** Book is added successfully and then removed from the database and UI instantly.
**Priority:** High

---

## 📌 Story 4: Build Member Management CRUD
**Jira ID:** LIB-5
**Priority:** Medium
**Story Points:** 3
**Dependencies:** LIB-3

**Description:** As a librarian, I need to register new library members and track their contact information.
**Acceptance Criteria:**
- Members require Name, Email, Phone, and Address.
- New members automatically default to `isActive: true`.
- Frontend displays an active/inactive status badge.
**Technical Notes:** Model must include `joinDate`.

### Test Cases
**Test ID:** TC-LIB5-1
**Linked Story:** LIB-5
**Preconditions:** Logged in as Admin.
**Test Steps:** 
1. Add a new member via the frontend modal.
2. Verify the member is listed with an "Active" badge.
**Expected Results:** Member is created with the current timestamp and correctly displayed in the dashboard.
**Priority:** Medium

---

## 📌 Story 5: Implement Borrowing & Fine Calculation Logic
**Jira ID:** LIB-6
**Priority:** Highest
**Story Points:** 8
**Dependencies:** LIB-4, LIB-5

**Description:** As a librarian, I need to issue and return books so that I can track inventory and automatically calculate overdue fines.
**Acceptance Criteria:**
- A member cannot borrow more than 3 books at a time.
- `availableCopies` on the Book model decreases on issue and increases on return.
- Fines are calculated automatically at $1.00 per day after a 14-day period.
**Technical Notes:** Requires cross-collection updates (BorrowRecord, Book, Member).

### Test Cases
**Test ID:** TC-LIB6-1
**Linked Story:** LIB-6
**Preconditions:** An active member and an available book exist.
**Test Steps:** 
1. Issue a book to the member.
2. Attempt to issue 3 more books to the same member.
3. Fast-forward the system date by 16 days (or simulate via API) and return the book.
**Expected Results:** The 4th book issue is rejected. The return calculates a $2.00 fine.
**Priority:** Highest

---

## 📌 Story 6: Build Interactive Dashboard Analytics
**Jira ID:** LIB-7
**Priority:** Low
**Story Points:** 3
**Dependencies:** LIB-6

**Description:** As a librarian, I want to see an overview of total books, active members, active borrows, and total fines so I can analyze library usage.
**Acceptance Criteria:**
- Four stat cards at the top of the dashboard.
- A Recharts area graph tracking fine accumulation over the last 10 records.
- A recent activity feed showing active borrows and their due statuses.
**Technical Notes:** Use `recharts` for the graph. Fetch all data using `Promise.all`.

### Test Cases
**Test ID:** TC-LIB7-1
**Linked Story:** LIB-7
**Preconditions:** Database is seeded with historical records.
**Test Steps:** 
1. Log in and navigate to the Overview tab.
2. Validate that the stat cards match the database totals.
**Expected Results:** Graph renders without crashing, totals exactly match database sums.
**Priority:** Medium
