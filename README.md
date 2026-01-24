# AdvocateUs 

AdvocateUs is a scalable fullstack web application designed for managing legal workflows across multiple user roles such as Admin, Attorney, Employee (Clerk), and Client.
The platform is built using Role-Based Fullstack Architecture (RBFA) to ensure strict access control, clean separation of concerns, and enterprise-level security.

This application serves as a centralized digital workspace for law firms, legal teams, clerks, and clients to manage cases, bookings, timesheets, and administrative operations efficiently.

<img width="1865" height="905" alt="Screenshot 2026-01-24 214502" src="https://github.com/user-attachments/assets/a065eb2a-8038-4ae2-af5e-d82999c29e93" />

---

##🚀 Project Overview

AdvocateUs follows a role-driven system, where each user only sees and accesses features relevant to their role.

Once authenticated:

- Users are redirected to their role-specific dashboard

- Unauthorized pages and APIs are fully restricted

- Backend and frontend both enforce role-based permissions

The project is maintained as a single monorepo, consolidating previously separate services into one clean, maintainable codebase.

---

## 👥 Supported User Roles & Usage

🛡 Admin

- System-level access

- Manage users, roles, and platform settings

- Monitor application-wide activity

- Access administrative dashboards

Base Route: /admin/*

⚖ Attorney

- Manage legal cases

- View client information

- Track case progress

- Integrate with Google Calendar for hearings/events

Base Route: /attorney/*

🧾 Employee (Clerk)

- Handle operational tasks

- Manage timesheets

- Assist attorneys with case data

- Access only assigned resources

Base Route: /employee/*

👤 Client

- Book appointments

- View case status

- Interact with assigned attorneys

- Securely access personal legal information

Base Route: /client/*

---

## 🧠 Role-Based Fullstack Architecture (RBFA)

The core principle of RBFA is:

Users should only see and access what their role allows.

RBFA ensures:

- No role logic scattered across the app

- Clean routing structure

- Secure API access

- Easy scalability for new roles

Each role includes:

- Dedicated frontend pages

- Protected backend APIs

- Role-based routing

- Shared reusable UI components where applicable

---

## 🔐 Authentication & Authorization Flow

User logs in using Google OAuth

Backend verifies the token using Firebase Admin SDK

User role is extracted and attached to the session

Frontend stores role information (Context / Local Storage)

User is redirected to the appropriate dashboard:

- /admin/dashboard

- /attorney/cases

- /employee/timesheet

- /client/bookings

Middleware enforces:

- Frontend route protection

- Backend API authorization

Cross-role access is completely blocked.

---

## 🧭 Role-Based Routing

| Role      | Base Route        |
|-----------|------------------|
| Admin     | `/admin/*`       |
| Attorney  | `/attorney/*`    |
| Employee  | `/employee/*`    |
| Client    | `/client/*`      |

- Centralized role-based route guards

- Shared UI components (headers, modals, buttons)

- Scalable and maintainable routing structure

🛠 Tech Stack

Frontend

- React

- Role-based routing

- Google OAuth (Sign-In)

- Context API / State Management

- Deployed on Vercel

Backend

- Node.js

- Express.js

- MongoDB

- Firebase Admin SDK

- Google OAuth (Login & Calendar integration)

- Deployed on Railway / EC2

---

## ✅ Key Features

Enterprise-grade role-based access control

Secure authentication using Google OAuth

Clean separation of frontend & backend responsibilities

Scalable architecture for future roles

Optimized developer experience with a monorepo setup

---

## 📌 Use Case

AdvocateUs is ideal for:

- Law firms

- Legal service platforms

- Attorney–client management systems

- Clerk and internal legal operations tracking
