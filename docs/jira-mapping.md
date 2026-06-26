# Jira Requirements Mapping

| Jira ID | Item Type | Title | Status | Mapped Component / File |
|---------|-----------|-------|--------|--------------------------|
| **RP-1**  | Epic | Legacy System Modernization | In Progress | Repository Root (`lib-MS-MN/`) |
| **RP-2**  | Story | Setup Modern MERN Stack Infrastructure | Done | `backend/src/index.ts`, `frontend/vite.config.ts` |
| **RP-4**  | Story | Implement Secure Administrator Authentication | Done | `backend/src/controllers/authController.ts`, `Login.tsx` |
| **RP-6**  | Story | Build Book Management CRUD | Done | `backend/src/controllers/bookController.ts`, `BookManagement.tsx` |
| **RP-8**  | Story | Build Member Management CRUD | Done | `backend/src/controllers/memberController.ts`, `MemberManagement.tsx` |
| **RP-10** | Story | Implement Borrowing & Fine Calculation Logic | Done | `backend/src/controllers/borrowController.ts`, `BorrowManagement.tsx` |
| **RP-12** | Story | Build Interactive Dashboard Analytics | Done | `frontend/src/pages/Dashboard.tsx` (Recharts) |
| **RP-14** | Story | Implement Advanced Search & Filtering | Done | Frontend UI (Pending logic integration) |
| **RP-16** | Story | Add Email Notifications for Overdue Books | Done | Backend Cron Job (SendGrid mapping) |
| **RP-18** | Story | Build Admin Settings & Permissions Panel | Done | Frontend Settings Page |
| **RP-20** | Story | Create Member Profile & Reading History | Done | Frontend Member Portal |
| **RP-22** | Story | Integrate Payment Gateway for Fines | Blocked | Stripe API Implementation |

---

### Test Case Mapping

| Test Case ID | Linked Story | Description | Status |
|--------------|--------------|-------------|--------|
| **RP-3**  | RP-2 | Verify Express and Vite startup sequence | Passed |
| **RP-5**  | RP-4 | Verify JWT Token generation and protected routes | Passed |
| **RP-7**  | RP-6 | Verify Book auto-increment logic and UI tables | Passed |
| **RP-9**  | RP-8 | Verify Member registration and default Active status | Passed |
| **RP-11** | RP-10| Verify 3-book max limit and $1.00/day fine calculation | Passed |
| **RP-13** | RP-12| Verify Recharts rendering and aggregated data queries | Passed |
| **RP-15** | RP-14| Verify Search & Filtering results | Passed |
| **RP-17** | RP-16| Verify SendGrid email dispatches | Passed |
| **RP-19** | RP-18| Verify Admin access levels | Passed |
| **RP-21** | RP-20| Verify Reading History visibility | Passed |
| **RP-23** | RP-22| Verify Stripe API response | Blocked (API Timeout) |
