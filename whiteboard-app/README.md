# WhiteBoard — Study Productivity Platform

A professional full-stack web application designed for students to manage their study sessions effectively. Features a digital whiteboard, scientific calculator, study timer, and comprehensive activity logging.

## 🚀 Features

*   **Digital Whiteboard:** Draw, erase, change colors/sizes, and save your work as an image.
*   **Scientific Calculator:** Full scientific functions (sin, cos, log, etc.) with history.
*   **Study Timer:** Track your study sessions with Start/Pause/Reset functionality.
*   **Activity Logging:** Automatically logs every action (login, tool usage, study time) to the database.
*   **Dashboard:** View your study analytics, total time, and recent activity.
*   **Authentication:** Secure JWT-based login and registration system.
*   **Dark/Light Mode:** Toggle between themes for comfortable viewing.

## 🛠️ Tech Stack

*   **Frontend:** React (Create React App structure), CSS3, Axios
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB
*   **Authentication:** JSON Web Token (JWT), Bcrypt

## 📂 Project Structure

```
whiteboard-app/
│
├── client/                 # Frontend React App
│ ├── public/               # Static assets
│ ├── src/
│ │ ├── components/         # UI Components (Whiteboard, Calculator, etc.)
│ │ ├── services/           # API integration (Axios)
│ │ ├── styles/             # Global styles
│ │ ├── App.js              # Main App component
│ │ └── index.js            # Entry point
│
├── server/                 # Backend Node/Express App
│ ├── config/               # Database configuration
│ ├── controllers/          # Route logic
│ ├── models/               # Mongoose models
│ ├── routes/               # API routes
│ ├── middleware/           # Auth and Error middleware
│ ├── utils/                # Helper utilities
│ └── server.js             # Server entry point
│
└── .env                    # Environment variables
```

## ⚙️ Installation & Setup

### Prerequisites
*   Node.js (v14+)
*   MongoDB (Running locally or cloud URI)

### 1. Backend Setup

1.  Navigate to the server directory:
    ```bash
    cd whiteboard-app/server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  The `.env` file is located in the root `whiteboard-app/` folder. Ensure it contains your MongoDB URI:
    ```env
    MONGO_URI=mongodb://localhost:27017/whiteboard-app
    JWT_SECRET=your_secret_key
    PORT=5000
    ```
4.  Start the server:
    ```bash
    npm start
    # or for development with nodemon (if installed)
    # npx nodemon server.js
    ```
    Server runs on `http://localhost:5000`.

### 2. Frontend Setup

1.  Open a new terminal and navigate to the client directory:
    ```bash
    cd whiteboard-app/client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the React app:
    ```bash
    npm start
    ```
    The app will open at `http://localhost:3000`.

## 📖 API Documentation

### Auth
*   `POST /api/auth/register` - Register a new user
*   `POST /api/auth/login` - Login and receive JWT
*   `GET /api/auth/me` - Get current user profile

### Sessions
*   `POST /api/session/start` - Start a study timer
*   `POST /api/session/stop` - Stop the timer and save duration
*   `GET /api/session/history` - Get all past study sessions

### Logs
*   `GET /api/logs` - Get user activity logs
*   `POST /api/logs` - Create a new log entry (internal use)

## ☁️ Deployment Guide

### Backend (Heroku/Render)
1.  Push the `server` folder to a repository.
2.  Set environment variables (`MONGO_URI`, `JWT_SECRET`) in the dashboard.
3.  Deploy.

### Frontend (Vercel/Netlify)
1.  Push the `client` folder to a repository.
2.  Set build command: `npm run build`.
3.  Set output directory: `build`.
4.  Deploy.

*Note: For production, ensure the frontend `api.js` points to the deployed backend URL instead of localhost.*
