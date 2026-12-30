# Repository guidance

- Read `docs/APP_SPEC.md`, `docs/DEPLOYMENT_PLAN.md`, and `docs/EXECUTION_PLAN.md` before implementation work.
- Follow the numbered execution checklist and mark an item complete only after its stated check passes. Keep the numbers stable across threads.
- Keep `frontend/` and `backend/` as independent npm projects with separate lockfiles. Do not add a root application package or a database for version 1.
- Preserve the documented `/api` contract, browser routes, stateless quiz IDs, and same-browser progress behavior. Update the source documents when an agreed change affects them.
- Keep secrets out of Git and frontend build variables. Commit example environment files only; keep the quiz signing secret in backend environment variables and stable across redeploys.
- Verify local builds and CI before attaching Railway service sources. Verify public browser-to-API behavior after deployment.
- Work on feature branches and use pull requests into protected `main`. Squash merge is the only enabled merge method.
