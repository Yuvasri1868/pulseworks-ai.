# PulseWorks AI

Full-stack, role-based workspace task manager.
**Stack:** React (Vite) · Node.js + Express · MongoDB + Mongoose · JWT + bcrypt

## Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## Setup

### 1. Server
```bash
cd server
npm install
cp .env.example .env      # then edit JWT_SECRET (and MONGO_URI if needed)
npm run dev               # http://localhost:5000
```

### 2. Client
```bash
cd client
npm install
npm run dev               # http://localhost:5173
```
Vite proxies `/api` and `/uploads` to the server, so no CORS setup is needed in development.

## Creating an admin
Public signup always creates a `member` (the role is never accepted from the request body).
Create or promote an admin with the seed script:
```bash
cd server
npm run seed:admin                              # admin@pulseworks.com / Admin@123
node scripts/seedAdmin.js you@example.com Pass123   # custom, or promotes an existing user
```
Log out and back in after promotion so the JWT carries the new role.

## Features by screen
| Screen | Route | Notes |
|---|---|---|
| SCR-01 Login / Signup | `/login`, `/signup` | PublicLayout, error banner "Invalid email or password" |
| SCR-03 Tasks dashboard | `/tasks` | Status tabs filter client-side, 3-col grid, activity feed |
| SCR-04 Create task | `/tasks/new` | Title 3-120 chars (UI + API), dd-mm-yyyy due date |
| SCR-05 Task detail | `/tasks/:id` | Status/priority edit, delete, attachments, AI summary, Ask |
| Admin | `/admin` | Admin only (UI guard + 403 from API) |

## API
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/v1/auth/signup | Public |
| POST | /api/v1/auth/login | Public |
| POST | /api/v1/auth/logout | Authenticated |
| GET | /api/v1/auth/me | Authenticated |
| GET | /api/v1/tasks?status=&priority= | Authenticated |
| POST | /api/v1/tasks | Authenticated |
| GET / PATCH / DELETE | /api/v1/tasks/:id | Authenticated |
| POST | /api/v1/tasks/:id/attachments | Authenticated (multipart, field `file`) |
| DELETE | /api/v1/tasks/:id/attachments/:attachmentId | Authenticated |
| POST | /api/v1/tasks/:id/summarise | Authenticated (simulated AI) |
| POST | /api/v1/tasks/:id/ask | Authenticated (simulated AI) |
| GET | /api/v1/admin/users?page=&limit= | Admin only (403 otherwise) |

## Security notes
- Passwords are salted and hashed with bcrypt in a `pre('save')` hook; the field is `select: false` and stripped from JSON.
- JWT contains `{ id, role }`, sent as an HTTP-only cookie and accepted as a Bearer header.
- `requireRole('admin')` middleware protects admin endpoints on the server.
- Uploads: PNG/JPG only, max 5 MB (multer), random filenames; files are deleted from disk when an attachment or task is removed.
- Members only see their own tasks; admins see all tasks.

## Folder structure
```
server/  config · controllers · middleware · models · routes · uploads · index.js
client/src/  components · context · layouts · routes · pages · services · index.jsx
```
