# Migration Report: Legacy C++ to MERN Stack

## Executive Summary
This report details the architectural transition of the Library Management System from a legacy, console-based C++ application to a modern, scalable web architecture utilizing the MERN stack (MongoDB, Express, React, Node.js). 

## 1. Legacy System Limitations (C++)
The original C++ system suffered from several structural bottlenecks:
- **Local Data Persistence**: Relied on flat files or in-memory arrays, leading to data loss and unreliability.
- **Single-User Access**: Only one user could interact with the console at a time.
- **Console Interface**: Clunky UI, lack of analytics, and no visual feedback.
- **Manual Calculation**: Fine logic and borrowing constraints had to be heavily monitored manually.

## 2. Modernization Strategy (MERN)
- **Database (MongoDB)**: Flat files were replaced with a flexible Document Database, allowing scalable storage for Books, Members, and Borrowing Records.
- **Backend API (Node/Express)**: Replaced monolithic procedural C++ functions with RESTful endpoints (`GET`, `POST`, `PUT`, `DELETE`).
- **Frontend (React/Vite)**: Replaced the console CLI with a dynamic, responsive Single Page Application (SPA) utilizing Tailwind CSS and Recharts for data visualization.

## 3. Key Features Re-Engineered
### Authentication
- *Legacy*: Hardcoded strings in `if` statements.
- *Modern*: Bcrypt hashed passwords stored in MongoDB, authenticated via JWT (JSON Web Tokens) with a protected routing middleware.

### Borrowing & Fine Logic
- *Legacy*: Basic date subtraction.
- *Modern*: Automated server-side date validation. The system restricts members to a 3-book limit and calculates a $1.00/day fine after a 14-day lending period, enforced via Mongoose schemas and controller logic.

### Analytics & Reporting
- *Legacy*: Simple list printing to the console.
- *Modern*: Integrated Recharts Area Graphs pulling aggregate data via `Promise.all()` from the database, delivering real-time actionable insights on the dashboard.

## 4. Challenges & Resolutions
- **TypeScript Strictness**: Migrating loose logic required enforcing Mongoose interfaces (`IBook`, `IMember`), ensuring compile-time safety across controllers.
- **Jira CI/CD Alignment**: Project management required transitioning from isolated development to a Jira-tracked sprint structure, achieved via automated Node.js REST API scripts.
