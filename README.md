# Library Management System - MERN Stack Modernization

## 1. Project Overview
This project is a modernized, scalable web-based Library Management System built using the MERN stack (MongoDB, Express, React, Node.js). It migrates a legacy C++ console-based application into a professional, responsive, and data-driven web portal with automated fine calculations, interactive dashboards, and Jira Software integration.

## 2. Architecture
The system relies on a monolithic RESTful architecture:
- **Frontend**: React (Vite), TypeScript, Tailwind CSS v4, Recharts (for Analytics), Zod & React Hook Form.
- **Backend**: Node.js, Express, TypeScript, Mongoose, JWT (JSON Web Tokens), Bcrypt.
- **Database**: MongoDB (Atlas Cloud).

## 3. Folder Structure
```
library_management_system/
│
├── lib-MS-MN/
│   ├── backend/          # Node.js, Express, TypeScript server
│   │   ├── src/          # Controllers, Models, Routes, config
│   │   └── package.json
│   │
│   └── frontend/         # React, Vite, Tailwind CSS web app
│       ├── src/          # Components, Pages, UI layout
│       └── package.json
│
├── docs/                 # Documentation (Test strategy, Migration, Automation)
├── jira_script.js        # Jira Ticket Automation Script
├── jira_status_automation.js # Jira Workflow Automation Script
└── README.md             # Project documentation
```

## 4. Environment Variables
To run this project locally, you must create `.env` files in both the frontend and backend directories.

**Backend (`lib-MS-MN/backend/.env`)**
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.yhp0e.mongodb.net/lib-ms?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
```

**Frontend (`lib-MS-MN/frontend/.env`)**
```env
VITE_API_URL=http://localhost:5000
```

## 5. Setup Instructions
1. Clone the repository to your local machine.
2. Navigate to the backend directory: `cd lib-MS-MN/backend`
3. Install backend dependencies: `npm install`
4. Navigate to the frontend directory: `cd ../frontend`
5. Install frontend dependencies: `npm install`

## 6. Running Locally
You will need two separate terminal windows to run the full stack:

**Terminal 1 (Backend Server)**
```bash
cd lib-MS-MN/backend
npm run dev
```

**Terminal 2 (Frontend Server)**
```bash
cd lib-MS-MN/frontend
npm run dev
```
Open your browser to `http://localhost:5173` to view the application.

## 7. Testing Instructions
- **API Testing**: Use Postman to hit the RESTful routes (`http://localhost:5000/api/books`). Ensure Bearer Tokens are attached for protected routes.
- **Frontend Testing**: Use React Developer Tools to inspect component states. Validate Zod forms by submitting empty inputs on the Add Book/Member modals.
- **Jira QA**: Execute the manual test cases automatically synced to Jira (e.g., test overdue fine generation by manually adjusting `borrowDate` in MongoDB Compass).

## 8. Jira Integration Setup
The repository includes direct API integration with Jira Software to manage backlogs and workflows.
1. Generate an API token from Atlassian Security: `https://id.atlassian.com/manage-profile/security/api-tokens`.
2. Insert your Domain, Email, API Token, and Project Key inside the Node.js scripts (`jira_script.js` & `jira_status_automation.js`).
3. Run the scripts using `node <script_name>` to automatically seed and move tickets across your Jira board.

## 9. Automation Workflow Explanation
- `jira_script.js`: Automatically generates Epics, User Stories, and QA Test Cases, mapping descriptions and acceptance criteria to the REST API.
- `jira_status_automation.js`: Simulates a standard developer workflow. It fetches issues, creates new stories, transitions statuses (`To Do` -> `In Progress` -> `Code Review` -> `Testing` -> `Done`), generates comments, and automatically logs blocking Bugs.

## 10. Troubleshooting Guide
- **"Cannot find module" Errors**: Often occurs when TypeScript hasn't compiled yet. Restart the `npm run dev` script or verify the `index.ts` imports.
- **MongoDB Connection Failed**: Double-check that your IP address is whitelisted in MongoDB Atlas Network Access. Verify the `.env` URI.
- **CORS Errors**: Ensure the frontend is calling `http://localhost:5000` and that `cors()` is instantiated in `backend/src/index.ts`.
- **Jira API Errors (401/403)**: API tokens expire or become invalid. Re-generate the token and ensure your Base64 `email:token` authorization header is properly encoded.
