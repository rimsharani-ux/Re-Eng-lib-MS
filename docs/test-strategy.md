# Testing Strategy & QA Plan

## 1. Overview
This document outlines the testing methodologies employed to ensure the stability, security, and performance of the Library Management System.

## 2. Test Environments
- **Local Development**: Tested on `localhost:5000` (Backend) and `localhost:5173` (Frontend).
- **Database**: MongoDB Atlas Sandbox environment.
- **Jira QA**: Test cases mapped to Jira Software via the Atlassian REST API.

## 3. Testing Layers

### 3.1 Frontend Testing
- **Form Validation**: Zod schemas combined with React Hook Form ensure data integrity before API submission (e.g., email validation, minimum string lengths).
- **UI/UX Testing**: Visual layout testing ensuring Tailwind CSS grid/flex structures adapt correctly to mobile, tablet, and desktop views.
- **State Management**: Ensuring React `useState` and `useEffect` hooks trigger proper re-renders when data (like Book availability) is updated.

### 3.2 Backend API Testing
- **Endpoint Verification**: Testing all REST routes (Auth, Books, Members, Borrowing).
- **Middleware Validation**: Attempting to access protected routes (e.g., `/api/books`) without a Bearer Token to ensure `protect` middleware blocks unauthorized access.
- **Business Logic Integration**:
  - Validating the 3-book maximum limit constraint for members.
  - Simulating historical dates in MongoDB to trigger and verify the $1.00/day overdue fine logic.

## 4. Jira Test Case Management
All manual and automated test strategies are synchronized with Jira. For each User Story, a corresponding `Sub-task` or `Linked Task` test case is generated.
- **Example Test Case**: `TC-05: Verify 3-book max limit and fine calculation`
  - *Preconditions*: Active member exists.
  - *Steps*: Issue 3 books. Attempt to issue 4th. Return overdue book.
  - *Expected Result*: 4th book blocked. Fine automatically applied.

## 5. Future Enhancements
- Implement **Jest** and **Supertest** for automated CI/CD backend endpoint testing.
- Implement **Cypress** for end-to-end (E2E) UI testing across the React dashboard.
