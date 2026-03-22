# 🎓 AttendX — Student Attendance Management System

A production-grade, full-stack Student Attendance Management System built with React, Node.js, Express, and MongoDB.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |

---

## 📁 Project Structure

```
attendance-system/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Business logic
│   ├── middleware/     # Auth, error handling, validation
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── utils/          # Seeder script
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── common/     # Sidebar, Layout, Header, Modal, etc.
    │   ├── context/         # AuthContext
    │   ├── pages/
    │   │   ├── auth/        # Login, Register
    │   │   ├── teacher/     # Dashboard, Students, Subjects, etc.
    │   │   └── student/     # Dashboard, Attendance, Calendar, Profile
    │   └── utils/           # API client, helpers
    ├── tailwind.config.js
    └── vite.config.js
```

---

## ⚙️ Prerequisites

- **Node.js** v18+
- **MongoDB** running locally or MongoDB Atlas URI
- **npm** or **yarn**

---

## 🚀 Setup & Run Instructions

### 1. Clone / Extract the project

```bash
cd attendance-system
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your values:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/attendance_system
# JWT_SECRET=your_super_secret_key_here
# JWT_EXPIRE=7d
# NODE_ENV=development
# FRONTEND_URL=http://localhost:5173
```

### 3. Seed the Database (Demo Data)

```bash
# From backend/ directory
npm run seed
```

This creates:
- **Teacher:** `teacher@demo.com` / `password123`
- **Students:** `alice@demo.com`, `bob@demo.com`, `carol@demo.com`, `david@demo.com`, `eva@demo.com`
- **All passwords:** `password123`
- 3 subjects with 30 days of attendance data

### 4. Start Backend

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Backend runs on: `http://localhost:5000`

---

### 5. Setup Frontend

```bash
# From project root
cd frontend

# Install dependencies
npm install
```

### 6. Start Frontend

```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 🔑 Demo Login

| Role | Email | Password |
|------|-------|----------|
| Teacher | teacher@demo.com | password123 |
| Student | alice@demo.com | password123 |
| Student | bob@demo.com | password123 |
| Student | david@demo.com | password123 (low attendance) |

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new student |
| POST | `/api/auth/login` | Login (any role) |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Subjects (Teacher only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subjects` | Get all subjects |
| POST | `/api/subjects` | Create subject |
| PUT | `/api/subjects/:id` | Update subject |
| DELETE | `/api/subjects/:id` | Delete subject |
| POST | `/api/subjects/:id/enroll` | Enroll student |
| DELETE | `/api/subjects/:id/enroll/:studentId` | Remove student |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/mark` | Mark bulk attendance (teacher) |
| GET | `/api/attendance/teacher/dashboard` | Teacher dashboard stats |
| GET | `/api/attendance/subject/:id/date/:date` | Get attendance for date |
| PUT | `/api/attendance/:id` | Edit attendance record |
| GET | `/api/attendance/student/dashboard` | Student dashboard |
| GET | `/api/attendance/student/summary` | Student subject summary |
| GET | `/api/attendance/student/calendar/:subjectId` | Calendar records |

### Reports (Teacher only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/subject/:subjectId` | Subject-wise report |
| GET | `/api/reports/student/:studentId` | Student-wise report |
| GET | `/api/reports/export/csv/:subjectId` | Export CSV |
| GET | `/api/reports/low-attendance` | Low attendance list |

---

## 🎨 Features

### Teacher Panel
- 📊 Dashboard with weekly attendance charts
- 👥 Student management with search & pagination
- 📚 Subject creation with student enrollment
- ✅ Mark attendance (present/absent/late/excused)
- 📈 Reports with export to CSV
- ⚠️ Low attendance alert dashboard

### Student Portal
- 📊 Personal dashboard with charts
- 📅 Subject-wise attendance with % calculation
- 🗓️ Calendar view with color-coded dates
- 🔔 Low attendance notifications
- 👤 Profile management

---

## 🔒 Security Features

- JWT authentication with expiry
- bcrypt password hashing (12 rounds)
- Role-based access control
- Rate limiting (500 req/15min; 20 login attempts/15min)
- Helmet.js security headers
- Input validation with express-validator
- CORS configuration

---

## 📦 Build for Production

```bash
# Frontend build
cd frontend && npm run build

# Serve the dist/ folder with any static server
# Or configure Express to serve it
```

---

## 🛠️ Extending the System

- **Email notifications:** Add nodemailer in `utils/mailer.js`, call on low attendance
- **QR Code attendance:** Generate QR with `qrcode` npm package per session
- **Export PDF:** Add `pdfkit` and create PDF report in `reportController.js`
- **Real-time updates:** Add Socket.io to server and React client
