# FarmGuard — Digital Farm Management Portal

MRL & AMU Monitoring System for Livestock | MERN-style stack with PostgreSQL

---

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT (7-day tokens)

---

## Project Structure
```
DESIGN_THINKING_PROJECT/
├── backend/
│   ├── prisma/schema.prisma       # DB schema
│   ├── src/
│   │   ├── index.js               # Express app entry
│   │   ├── seed.js                # Seed demo data
│   │   ├── middleware/auth.js     # JWT middleware
│   │   ├── controllers/           # Business logic
│   │   └── routes/                # API routes
│   ├── .env                       # DB config
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx                # Routes
    │   ├── context/AuthContext.jsx
    │   ├── components/            # Layout, Modal, Cards
    │   ├── pages/                 # All page components
    │   └── utils/api.js           # Axios instance
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL running locally

### 1. Database Setup
```sql
CREATE DATABASE farmdb;
```

### 2. Backend Setup
```bash
cd backend
npm install
# Edit .env — set your PostgreSQL credentials
npx prisma db push
node src/seed.js
npm run dev
```
Backend runs on: http://localhost:5000

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

---

## Demo Login Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@farm.com | password123 |
| Farmer | farmer@farm.com | password123 |
| Veterinarian | vet@farm.com | password123 |


---

## Features
- ✅ JWT auth with role-based access (Farmer / Vet / Admin)
- ✅ Livestock CRUD with QR code generation
- ✅ AMU treatment tracking with auto withdrawal period calculation
- ✅ MRL test results with auto Safe/Exceeded status
- ✅ Real-time alerts for MRL violations & withdrawal periods
- ✅ Dashboard with charts (monthly AMU, compliance rate)
- ✅ Reports with PDF & CSV export
- ✅ Admin panel with user management
- ✅ Dark mode toggle
- ✅ Fully responsive UI
