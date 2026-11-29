# SnackStream

Short-form food videos from local kitchens. Customers scroll a vertical reel feed, like, save, and comment on dishes. Food partners (kitchens) upload videos and track how they perform.

## Features

**Customers**
- Vertical reel feed with autoplay, tap to pause, double-tap to like, mute toggle, progress bar and infinite scroll
- Like, save and comment (optimistic updates with rollback on error)
- Explore: search, category filters, newest / most-liked sorting, infinite grid
- Saved collection, account page, shareable `/watch/:id` links (Web Share API with clipboard fallback)
- Browsing is public. Guests are prompted to sign in when they try to interact.

**Food partners**
- Dashboard with views, likes, saves and comments per video and in total
- Upload with drag and drop, preview, client-side validation and real upload progress
- Edit or delete videos (deletes cascade to likes, saves, comments and the stored file)
- Editable public store page (bio, address with map link)

**Platform**
- Role-based JWT auth in an httpOnly cookie (`user` / `foodPartner`), with per-role route guards on API and UI
- Input validation with per-field errors, central JSON error handling, rate-limited auth endpoints, Helmet, CORS allow-list
- Race-safe like/save toggles (unique compound indexes), cursor pagination, view counting
- Video storage on ImageKit, or on local disk when ImageKit isn't configured (handy for development)
- Lazy-loaded routes, error boundary, skeleton loaders, toasts, responsive layout (bottom nav on mobile, top nav on desktop)

## Tech stack

- **Backend:** Node.js, Express 5, MongoDB + Mongoose, JWT, bcryptjs, Multer, ImageKit, Helmet, express-rate-limit
- **Frontend:** React 19, React Router 7, Axios, Tailwind CSS 4, Vite 7

## Getting started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Optional: an ImageKit account. Without one, videos are saved to `backend/uploads/`.

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:3000, restarts on changes
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```
In development Vite proxies `/api` and `/uploads` to the backend, so no CORS setup is needed.

### Tests
```bash
cd backend
npm test
```
The integration suite runs against `mongodb://localhost:27017/snackstream_test` (override with `TEST_MONGODB_URI`) and drops that database when it finishes.

## Configuration

**Backend** (`backend/.env`, see `.env.example`)

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Required in production |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `PORT` | API port (default `3000`) |
| `CLIENT_URL` | Comma-separated allowed origins. Required in production. |
| `COOKIE_SAMESITE` | `lax` (default in dev) or `none` (default in prod, requires HTTPS) |
| `STORAGE_DRIVER` | `imagekit` or `local` (auto-detected) |
| `IMAGE_KIT_*` | ImageKit credentials |
| `MAX_VIDEO_MB` | Upload limit (default `100`) |

**Frontend** (`frontend/.env`, see `.env.example`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL. Defaults to `/api`. Set the full URL in production. |
| `VITE_BACKEND_URL` | Backend that the dev server proxies to |
| `VITE_CURRENCY` | Currency for prices (default `INR`) |

## API overview

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/user/register`, `/api/auth/user/login` | none | Customer auth |
| POST | `/api/auth/food-partner/register`, `/api/auth/food-partner/login` | none | Partner auth |
| POST | `/api/auth/logout` | none | Clear the session |
| GET | `/api/auth/me` | optional | Current account (`user: null` for guests) |
| GET | `/api/food` | optional | Feed. `limit`, `cursor`, `q`, `category`, `partner`, `sort=latest\|popular` |
| GET | `/api/food/categories` | none | Top categories |
| GET | `/api/food/:id` | optional | Single item |
| POST | `/api/food` | partner | Upload (multipart: `video`, `name`, `description`, `price`, `category`) |
| PATCH / DELETE | `/api/food/:id` | owner | Edit / delete |
| POST | `/api/food/like`, `/api/food/save` | user | Toggle (`{ foodId }`) |
| GET | `/api/food/save` | user | Saved items |
| GET / POST | `/api/food/:id/comments` | none / user | List / add comments |
| DELETE | `/api/food/comments/:commentId` | author | Delete a comment |
| POST | `/api/food/:id/view` | none | Count a view |
| GET | `/api/food-partner/:id` | none | Public store with stats and videos |
| GET / PATCH | `/api/food-partner/me` | partner | Own profile |
| GET | `/api/health` | none | Health check |

## Project structure
```
backend/
  server.js                 # bootstrap + graceful shutdown
  src/
    app.js                  # express app, security middleware, routes
    config/env.js           # env parsing and defaults
    controller/             # route handlers
    middlewares/            # auth, upload, error handling
    models/                 # mongoose schemas
    routes/
    services/storage.service.js
    utils/  validators/
  tests/api.test.js
frontend/src/
  components/               # ReelFeed, CommentsSheet, FoodGrid, Header, BottomNav, ui/
  contexts/                 # Auth, Toast
  hooks/                    # useFeed, useFoodActions, useAuthForm
  layouts/  lib/  pages/  routes/
```
