# SwiftParcel — Courier Booking & Tracking System

**ITUE301 Advanced Web Development Frameworks · Set A · Roll No. 24IT019**

SwiftParcel is an ITUE301 Set A practical project demonstrating a React/Vite frontend and an Express/Mongoose REST API. Customers can register, book and cancel eligible parcels, and filter their shipment history. Agents can toggle hub operations. JWT authentication, hub caching, and asynchronous parcel-booking notifications are included.

## Technology stack

- React 18, Vite 6, React Router 6
- Node.js, Express 4, Mongoose 8, MongoDB
- JWT authentication and bcryptjs password hashing
- node-cache for the 60-second hub cache
- Node.js EventEmitter for asynchronous notification simulation

## Folder structure

```text
frontend/
  src/
    components/       NavBar, ParcelCard, ProtectedRoute
    context/          AuthContext
    pages/            LoginPage, BookParcelPage, MyParcelsPage, AgentPanel
    App.jsx
    api.js
backend/
  config/             appConfig.js, db.js
  controllers/        authController, hubController, parcelController
  events/             parcelEvents
  listeners/          notificationListener
  middleware/         auth, authorization, validation, logging, errors
  models/             Customer, Hub, Parcel
  routes/             authRoutes, hubRoutes, parcelRoutes
  seed/               demo data and seed command
  server.js            node server.js entry point
VIVA.md                Viva questions and file explanations
POSTMAN.md             Request-by-request API testing guide
```

## Requirements and MongoDB on Windows

Install Node.js 20 or newer and MongoDB Community Server. In an elevated PowerShell window, check/start the MongoDB Windows service:

```powershell
Get-Service MongoDB
Start-Service MongoDB
```

If `Get-Service` reports that the service does not exist, install MongoDB Community Server with the Windows MSI and enable **Install MongoD as a Service**. Alternatively, start a local MongoDB process in a separate terminal if you installed the ZIP distribution:

```powershell
mongod --dbpath C:\data\db
```

Create `C:\data\db` first if that folder does not exist. The app connects to `mongodb://127.0.0.1:27017/swiftparcel` by default.

## Environment configuration

Copy the example files only when the corresponding `.env` file does not already exist. Never commit `.env`.

PowerShell:

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
if (-not (Test-Path frontend\.env)) { Copy-Item frontend\.env.example frontend\.env }
```

Command Prompt:

```bat
if not exist backend\.env copy backend\.env.example backend\.env
if not exist frontend\.env copy frontend\.env.example frontend\.env
```

`backend\.env`:

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```

Replace `JWT_SECRET` with a long random value. `frontend\.env` contains `VITE_API_URL=http://localhost:5000/api/v1`. If reusing an older `.env`, update its `JWT_SECRET`; the server defaults to the SwiftParcel database unless you set `MONGO_URI`.

## Install, seed, and run

Open two terminals at the project root.

Terminal 1 — backend:

```powershell
cd backend
npm install
npm run seed
node server.js
```

Or start it using `npm start`. The server also seeds the demo hubs/accounts during startup, so the explicit seed command is optional. Backend health: <http://localhost:5000/api/v1/health>.

Terminal 2 — frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. To create a production build, run `npm run build` in `frontend`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@swiftparcel.test` | `Customer123!` |
| Agent | `agent@swiftparcel.test` | `Agent123!` |

These are local examination accounts only. Registration always creates a customer account; sending a different role in a registration request is ignored.

## API endpoints

Prefix all routes with `http://localhost:5000/api/v1`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Authenticate and receive a one-hour JWT |
| GET | `/hubs` | Public | List hubs; cached for 60 seconds (`X-Cache: MISS/HIT`) |
| PATCH | `/hubs/:id` | Agent | Toggle a hub's operational state and invalidate the cache |
| POST | `/parcels` | Customer JWT | Book a parcel; backend calculates the charge |
| GET | `/parcels/my` | Customer JWT | List the signed-in customer's parcels |
| GET | `/parcels` | Agent JWT | List all parcels for the agent panel |
| PATCH | `/parcels/:id/cancel` | Owner JWT | Cancel only a booked parcel owned by the caller |
| PATCH | `/parcels/:id/status` | Agent/admin JWT | Advance exactly one step in the delivery status flow |
| GET | `/health` | Public | Check whether the API is running |

Parcel charge is computed by the server: `round((₹50 + ₹20 × weightKg) × 1.5)` for express and `round(₹50 + ₹20 × weightKg)` for standard. Any client-supplied `charge` is ignored.

For exact URLs, headers, sample bodies, and a suggested test sequence, see [POSTMAN.md](./POSTMAN.md).

## Architecture and exam evidence

### Richardson Maturity Model

This API is **Level 2**: it exposes resource-oriented URLs, uses HTTP methods for actions, and returns meaningful HTTP status codes. It does not implement Level 3 hypermedia links (HATEOAS).

### Lazy-loading bundle-size comparison

The original non-lazy baseline must be measured from a separate build of the pre-lazy version; no baseline measurement is available in this workspace. The after-lazy figures below are from the verified Vite build in this workspace:

| Build | Main JS bundle (bytes or KiB) | AgentPanel JS chunk (bytes or KiB) |
|---|---:|---:|
| Before lazy loading | Not measured from a genuine eager-loading build | N/A |
| After lazy loading | 236.66 kB | 4.09 kB |

Measurement steps:

1. In `frontend`, run `npm run build`; note the JS bundle sizes printed by Vite and inspect `frontend\dist\assets`.
2. Record the pre-lazy measurements only after building the non-lazy baseline version; retain the result for comparison.
3. Build the current app and verify a separate asset with `AgentPanel` in its filename exists in `frontend\dist\assets`.
4. Open <http://localhost:5173> with DevTools → **Network**, enable **Slow 3G**, and clear the network log.
5. Sign in as a customer and confirm the AgentPanel chunk has not downloaded. Sign in as the agent and open `/agent`; confirm the chunk downloads at that point.
6. Fill the table with the actual Vite output and browser observation. Do not estimate or copy invented measurements.

### Hub-cache timing measurements

Use Postman to measure the `GET /hubs` request in milliseconds. Use an agent `PATCH /hubs/:id` between MISS trials to invalidate the cache. Record actual response times; do not treat these blank cells as measured results.

| Cache result | Response time (ms) |
|---|---:|
| MISS — trial 1 | 30.62 |
| MISS — trial 2 | 6.86 |
| MISS — trial 3 | 8.17 |
| MISS — average | 15.22 |
| HIT — trial 1 | 20.05 |
| HIT — trial 2 | 5.19 |
| HIT — trial 3 | 4.74 |
| HIT — average | 9.99 |

Calculate each average as `(trial 1 + trial 2 + trial 3) / 3`. Cache timing interpretation: **In the verified 2026-12-08 run, the measured MISS average was 15.22 ms and the HIT average was 9.99 ms, so cache hits were faster in this run; timing depends on the machine and should be repeated before submission.**

### EventEmitter evidence

1. Keep the backend terminal visible and submit a valid parcel booking.
2. In Postman, note the successful `201 Created` response.
3. Confirm the request logger prints the POST status/response time before the `[NOTIFY] done` line, approximately two seconds later.
4. Capture the terminal output and Postman response; do not report an unobserved timing.

### Scaling analysis

The `node-cache` instance is local to one Node.js process, so three backend instances can each return different cached hub data. An invalidation on one instance does not clear the other instances' caches. The in-process EventEmitter also delivers events only to listeners in the same process, and queued notification work is lost if that process stops. A shared Redis cache with coordinated invalidation and a durable message broker such as RabbitMQ or Kafka are appropriate distributed replacements.

## Screenshots to capture

- Customer login and parcel booking form with the live estimate.
- Successful booking response showing the backend tracking ID and the parcel in My Parcels.
- Parcel status filter and the conditional Cancel button (before and after cancellation).
- Agent hub panel and successful hub toggle.
- Postman evidence for endpoint/auth/cache tests.
- DevTools Network proof of the lazy AgentPanel chunk loading only at `/agent`.
- Backend terminal showing the POST response log before `[NOTIFY] done`.
- Vite production build output and `dist\assets` AgentPanel chunk.
- Genuine AgentPanel browser screenshot: `screenshots\Task1-Frontend\AgentPanel.png`.
- PDF report structure with actual verified evidence: `24IT019_SetA_Report.pdf`. Remaining Postman, MongoDB Compass, Slow 3G, and GitHub screenshots must be added manually.

## GitHub submission

Create a **public** repository named `itue301-exam-24it019-A` on GitHub (do not initialize it with a README if you already have this one). Then, from the project root, run:

```powershell
git init
git add .
git commit -m "Build SwiftParcel courier booking and tracking system"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/itue301-exam-24it019-A.git
git push -u origin main
git rev-parse HEAD
```

Replace `<YOUR_GITHUB_USERNAME>` with your own GitHub username. The final command prints the commit SHA. Check `git status` before pushing and ensure neither `.env` file is staged.

## Viva preparation

See [VIVA.md](./VIVA.md) for beginner-friendly question-and-answer explanations and a guide to the important source files.
