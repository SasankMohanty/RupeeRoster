# RupeeRoster

A full-stack personal finance management app that lets you track income, expenses, budgets, and transactions in a clean, modern UI.

## 🚀 Features

- **User Authentication**: Register, login, and password reset flows (email reset link) with secure JWT sessions.
- **Income Tracking**: Record and categorize income items.
- **Expense Tracking with Alerts**: Record expenses and automatically **highlight any expense over 10,000** so you can quickly spot large spendings.
- **Budget Management**: Create budgets, compare spending against targets, and get visual cues when you’re close to or over budget.
- **Transactions History**: View a history of all income/expense transactions with timestamps.
- **Forgot Password Flow**: Request a secure reset link by email and update your password safely.
- **Responsive UI**: Clean responsive design built with React + Tailwind.
- **API Backend**: Node.js + Express backend with MongoDB persistence.

## 🏗️ Project Structure

- `/frontend` – React (Vite) frontend
- `/backend` – Express API backend

## 🧩 Prerequisites

- Node.js v16+ (or latest LTS)
- npm (comes with Node.js)
- MongoDB (local or Atlas)

## ✅ Setup & Run (Local)

### 1) Backend

1. Navigate to backend:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (or copy from `.env.example` if provided) with values like:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/finance-tracker
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173

   SMTP_HOST=smtp.example.com
   SMTP_PORT=587
   SMTP_EMAIL=your@email.com
   SMTP_PASSWORD=your_smtp_password
   FROM_NAME=Finance Tracker
   FROM_EMAIL=no-reply@yourdomain.com
   ```
4. Start backend:
   ```bash
   npm run dev
   ```

### 2) Frontend

1. In a new terminal, navigate to frontend:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file with the API URL:
   ```env
   VITE_API_URL=http://localhost:5001
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```

## 🧪 Testing the App

1. Open your browser at `http://localhost:5173`
2. Register a user
3. Add income, expenses, budgets, and view transactions
4. Use **Forgot Password** flow to verify reset emails (requires SMTP configuration)

## 🛠️ Notes

- The backend exposes API routes under `/api/*` (e.g., `/api/auth/login`).
- Email sending uses Nodemailer; ensure your SMTP settings are correct for password reset to work.

---
