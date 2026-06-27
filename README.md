# SnackStream

A food video streaming app with user and food partner accounts.

## Features

- User Authentication (Sign up/Login)
- Food Partner Authentication (Sign up/Login)
- Food Video Upload
- Video Feed (Vertical reels)
- Like and Save Videos
- Food Partner Profiles

## Tech Stack

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- ImageKit for video storage
- JWT for authentication
- bcryptjs for password hashing

**Frontend:**
- React 19
- React Router
- Axios
- Tailwind CSS
- Vite

## Setup Instructions

### 1. Prerequisites
- Node.js
- MongoDB (local or MongoDB Atlas)
- ImageKit account (for video storage)

### 2. Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env` file (copy from `.env.example` and fill in your details):
   - `MONGODB_URI`: MongoDB connection string
   - `JWT_SECRET`: Secret key for JWT tokens
   - `IMAGE_KIT_PUBLIC_KEY`: Your ImageKit public key
   - `IMAGE_KIT_PRIVATE_KEY`: Your ImageKit private key
   - `IMAGE_KIT_URL_ENDPOINT`: Your ImageKit URL endpoint

4. Start the backend server:
   ```bash
   npm start
   ```
   Backend runs on http://localhost:3000

### 3. Frontend Setup
1. Navigate to frontend directory (from root):
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Frontend runs on http://localhost:5173

## Project Structure
```
SnackStream/
├── backend/
│   ├── src/
│   │   ├── controller/
│   │   ├── db/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        ├── routes/
        └── main.jsx
```
