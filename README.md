# sisterschoice

Sisters Choice Laddus e-commerce application with a React/Vite frontend and Express/MongoDB API.

## Development

Install dependencies at the repository root and in both packages, then run the combined development servers:

```powershell
npm install
npm install --prefix backend
npm install --prefix frontend
npm run dev
```

## Build and tests

```powershell
npm run build
npm test --prefix backend
```

## Backend configuration

Copy `backend/.env.example` to `backend/.env` and configure your local MongoDB URI and service credentials. The `.env` file is ignored by Git and must never be committed. The backend defaults to the `sisterschoice` MongoDB database; you can set `MONGO_DB_NAME` to override it.

To import the sample catalog into the configured database, run `npm run seed --prefix backend`. The seeder clears application collections before importing data.

## Render deployment

The root `render.yaml` deploys the backend API from `backend/`, runs its build check, starts it with `npm start`, and probes `/api/v1/health`. Set `MONGODB_URI` and `CLIENT_URL` in the Render service environment. `MONGO_DB_NAME` and `JWT_SECRET` are configured by the Blueprint. The API binds to `0.0.0.0` and uses Render's `PORT` value.

For a separately deployed static frontend, set `VITE_API_BASE_URL` to the backend's public URL ending in `/api/v1` before building (see `frontend/.env.example`).
