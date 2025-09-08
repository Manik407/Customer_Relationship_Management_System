# CRM System (Customer Relationship Management)

A full-stack CRM application built with **Next.js (frontend)** and **Node.js + Express + MongoDB (backend)**.  
The app supports authentication (JWT + refresh tokens with cookies), role-based access control (admin vs agent), and modules for **Leads, Customers, and Tasks**.

---

## 🚀 Features

- **Authentication**

  - Register / Login with JWT
  - Refresh token stored in secure HTTP-only cookies
  - Password reset via email (using Nodemailer + Gmail)

- **Role-based Access**

  - `admin`: Full access to users, customers, tasks, and leads
  - `agent`: Restricted access (only their own data)

- **Modules**

  - **Leads**: Create, update, delete, assign to agents
  - **Customers**: Track customer details, tags, status, notes
  - **Tasks**: Assign tasks to leads/customers, set due dates, priorities, statuses
  - **Activities**: Log important user actions (register, login, create/update/delete records)

- **UI**
  - Built with Next.js + Tailwind CSS
  - Protected routes with role checks
  - Clean, responsive layout with admin-only Navbar

---

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, Axios, Tailwind CSS
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Auth**: JWT (access + refresh), Cookies, bcrypt
- **Email**: Nodemailer (Gmail App Passwords)

---

## 📦 Installation

### 1. Clone the repo

```bash
1. Clone the projct repo.
cd crm-app
2. Backend setup
cd backend
npm install
Create a .env file inside backend/:
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/crmdb

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d
CLIENT_ORIGIN=http://localhost:3000

EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_generated_app_password
Run backend:
npm start

3. Frontend setup
cd ../frontend
npm install

Create .env.local inside frontend/:

NEXT_PUBLIC_API_URL=http://localhost:5000/api


Run backendtend:
cd backend
npm run dev

Seeding with backend:
cd backend
npm run seed

Run Frontend:
cd frontend
npm run dev

The app will be available at:

Frontend → http://localhost:3000

Backend → http://localhost:5000

🔑 Default Roles

Admin has access to everything including /users management.

Agent can only view/manage their own assigned leads, customers, and tasks.

// example admin
{
  "name": "Admin User",
  "email": "admin@crm.test",
  "password": "admin123",  // will be hashed on save
  "role": "admin"
}

crm/
├── backend/
│   ├── src/
│   │   ├── models/        # Mongoose models (User, Customer, Task, Activity)
│   │   ├── routes/        # Express routes (auth, users, customers, tasks)
│   │   ├── middleware/    # Auth & RBAC middlewares
│   │   └── utils/         # Mailer, helpers
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── pages/         # Next.js pages (auth, leads, customers, tasks)
    │   ├── context/       # AuthContext for global state
    │   ├── lib/           # Axios API wrapper
    │   └── components/    # ProtectedRoute, Navbar, etc.
    └── package.json

📌 Notes

Make sure MongoDB connection string in .env is correct.

In production, update cookie security settings (secure: true, sameSite: 'None').

📝 License

This project is for educational & internship purposes.

```
