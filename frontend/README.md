# TaskFlow

A full-stack project management tool (Trello/Asana-style) with real-time updates via Socket.IO.

**Stack:** React, Node.js, Express, MongoDB, Socket.IO

**Features:** Auth, project boards, task assignment, live comments, real-time sync across users

## Setup

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Add a `.env` file in `backend/` with:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/projectmanager
JWT_SECRET=yoursecretkey123
```