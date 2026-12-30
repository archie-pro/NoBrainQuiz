# NoBrainQuiz

NoBrainQuiz is a small public multiple-choice quiz app being built as a learning project for a separately deployed frontend and API, GitHub CI, Docker, and Railway. Version 1 will have 10 backend-owned questions and no database or accounts.

Repository: [archie-pro/NoBrainQuiz](https://github.com/archie-pro/NoBrainQuiz).

Changes go through pull requests into protected `main`; squash is the only enabled merge method.

The app is currently in setup. The welcome page calls the backend health endpoint; the quiz flow is still planned.

## Repository layout

- `frontend/` — React, Vite, and TypeScript website
- `backend/` — Express and TypeScript API, deployed with Docker
- `docs/` — product specification, deployment plan, and execution checklist

## Planning documents

- [App specification](docs/APP_SPEC.md)
- [Deployment plan](docs/DEPLOYMENT_PLAN.md)
- [Execution plan](docs/EXECUTION_PLAN.md)

Start with the execution plan for the current tasks.

## Run the backend locally

Use Node.js 26 LTS. In `backend/`, copy `.env.development.example` to `.env.development`, then run `npm ci` and `npm run dev`. The dev command loads that local file and watches TypeScript changes. It sets `WEB_ORIGIN=http://localhost:5173` and `PORT=3000`. Open `http://localhost:3000/api/health` to see `{ "status": "ok" }`. The API refuses to start without `WEB_ORIGIN`.

To check the container Railway will build, run these commands from `backend/`:

```sh
docker build -t nobrainquiz-backend .
docker run --rm -p 3000:3000 -e PORT=3000 -e WEB_ORIGIN=http://localhost:5173 nobrainquiz-backend
```

The same health URL should work. Stop the container with Ctrl+C. Docker builds the compiled JavaScript and installs production dependencies; it does not watch local edits. For a production build without Docker, run `npm run typecheck`, `npm run build`, then `npm start` in `backend/` with `WEB_ORIGIN` set in the process environment.

## Run the welcome page locally

Keep the backend running on port 3000 in one terminal. In a second terminal:

```sh
cd frontend
cp .env.development.example .env.development
npm ci
npm run dev
```

Open `http://localhost:5173`. The local env file points the browser directly to `http://localhost:3000/api/health`; the backend permits that origin through CORS. If the backend is stopped, the page shows a retry action.

To build the static Website, set `VITE_API_BASE_URL` to an API origin in the process environment or an ignored `.env.production` file, then run `npm run build` in `frontend/`; the output is `frontend/dist`. The build fails if the value is missing or is not an HTTP(S) origin. For Railway, set the Website variable to `https://${{Backend.RAILWAY_PUBLIC_DOMAIN}}` and the API's `WEB_ORIGIN` to `https://${{Frontend.RAILWAY_PUBLIC_DOMAIN}}`, replacing `Backend` and `Frontend` with the actual service names. Both values omit a trailing slash. Vite embeds its variable in the public build, so it must not contain a secret. The `.env.example` files show the required variable names; the `.env.development.example` files supply local-only values.
