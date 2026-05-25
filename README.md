# 🚨 SafeAlert — Personal Emergency SOS Web App

A full-stack emergency response web application built with **React**, **Node.js**, **Express**, and **PostgreSQL**. One tap sends your live location to all your trusted contacts via email.

---

## 🌟 Features

- 🔐 **User Authentication** — Secure register/login with JWT
- 👥 **Trusted Contacts** — Add up to 5 emergency contacts
- 🆘 **One-Tap SOS** — Instantly alert all contacts with your GPS location
- 📧 **Email Alerts** — Beautiful HTML emails via Nodemailer
- 📍 **Live Location** — Google Maps link auto-attached to alerts
- 📋 **Incident History** — View all past SOS alerts

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Auth | JWT + bcryptjs |
| Email | Nodemailer (Gmail) |
| Deploy | Vercel (frontend) + Render (backend) |

---

## 📁 Project Structure

```
safealert/
├── backend/
│   ├── db/index.js          # PostgreSQL connection + schema
│   ├── middleware/auth.js   # JWT middleware
│   ├── routes/
│   │   ├── auth.js          # Register & Login
│   │   ├── contacts.js      # CRUD for contacts
│   │   └── sos.js           # SOS trigger + history
│   ├── server.js            # Express entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── AuthPage.jsx    # Login / Register
    │   │   └── Dashboard.jsx   # Main app
    │   ├── utils/api.js        # Axios instance
    │   ├── App.jsx
    │   └── main.jsx
    └── .env.example
```

---

## 🚀 Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/safealert.git
cd safealert
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your DATABASE_URL, JWT_SECRET, EMAIL_USER, EMAIL_PASS
npm run dev
```

### 3. Setup Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## ⚙️ Environment Variables

### Backend `.env`
```
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/safealert
JWT_SECRET=your_secret_key
EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_gmail_app_password   # Generate at myaccount.google.com/apppasswords
CLIENT_URL=http://localhost:5173
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 📧 Gmail Setup (for email alerts)
1. Enable 2-Factor Authentication on your Google account
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Generate an App Password for "Mail"
4. Use that password as `EMAIL_PASS`

---

## 🗄️ Database Setup
Create a PostgreSQL database:
```sql
CREATE DATABASE safealert;
```
Tables are auto-created on server start via `initDB()`.

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/contacts` | Yes | Get all contacts |
| POST | `/api/contacts` | Yes | Add contact |
| DELETE | `/api/contacts/:id` | Yes | Remove contact |
| POST | `/api/sos/trigger` | Yes | Send SOS alert |
| GET | `/api/sos/history` | Yes | Get alert history |

---

## 🎯 Future Enhancements
- [ ] SMS alerts via Twilio
- [ ] WhatsApp integration
- [ ] PWA support (installable on phone)
- [ ] Real-time location tracking
- [ ] Admin dashboard with heatmaps

---

## 👨‍💻 Author
Built as a B.Tech final year portfolio project.

## 📄 License
MIT License
