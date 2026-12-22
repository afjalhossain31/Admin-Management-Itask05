# Admin Management System (Task #5)

A full-stack user management web application built with **React (Vite)**, **Node.js (Express)**, **Prisma ORM (v6)**, and **PostgreSQL (Neon.tech)**. It implements secure authentication, email verification, bulk user management actions, self-block protection, and database-level unique email indexing.

## Live Demo & Submission Links
- **Frontend (Vercel):** https://admin-management-itask05.vercel.app
- **Backend API (Render):** https://admin-management-itask05.onrender.com
- **GitHub Repository:** https://github.com/afjalhossain31/Admin-Management-Itask05
- **Video Demo:** [YOUR_VIDEO_DEMO_LINK]

## Key Features
- **Authentication & Authorization:**
  - User registration with hashed passwords and **SMTP email verification** (`Active`, `Unverified`, `Blocked` statuses).
  - Secure login using **JWT** tokens with protected API middleware checking user existence and block status on every request.
- **Database-Level Unique Constraint (`P2002`):**
  - Enforced via a PostgreSQL `UNIQUE INDEX` (`users_email_unique_idx`) on the `email` column.
  - Duplicate email registrations are caught directly via Prisma error code `P2002` without manual pre-checks in application code.
- **User Management Dashboard:**
  - Tabular view with sorting, real-time filtering (by name, email, or status), and multi-select checkboxes (including Select All).
  - Bulk toolbar actions: **Block**, **Unblock**, **Delete**, and **Delete unverified**.
  - **Self-Block Protection:** Blocking or deleting your own account immediately logs you out and redirects to `/login`.
- **Enhanced "Last seen" UI:**
  - Displays relative time formatting (e.g., `5 minutes ago`, `less than a minute ago`), hoverable full-timestamp tooltips, and mini activity sparkline bars.

## Tech Stack
- **Frontend:** React, Vite, Bootstrap 5, Axios, React Router
- **Backend:** Node.js, Express, Prisma ORM (v6), JWT, Nodemailer (SMTP)
- **Database:** PostgreSQL (hosted on Neon.tech)
- **Deployment:** Vercel (Frontend) & Render (Backend)

## Project Structure
```text
Admin-Management-Itask05/
├── backend/
│   ├── prisma/              # Schema, migrations & users_email_unique_idx
│   ├── src/
│   │   ├── middleware/      # Auth & blocked-user verification middleware
│   │   ├── routes/          # auth.js (register/login/verify/P2002) & users.js
│   │   ├── utils/           # Nodemailer SMTP helper
│   │   └── server.js        # Express server entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/             # Axios instance with VITE_API_URL
    │   ├── components/      # AppLogo.jsx
    │   └── pages/           # Login.jsx, Register.jsx, Dashboard.jsx
    ├── vercel.json          # SPA routing rewrites
    └── package.json