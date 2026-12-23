# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Implement the `/teams`, `/leaderboard`, and `/workouts` React routes to call the shared API client, render real data, show an explicit empty state when a list has no items, and surface API failures as an accessible (role="alert") message instead of the current "Implementation pending" placeholder.
- Logic tier decision: Implement the Express routes/services in `src/routes/api.ts` for activities, teams, leaderboard, and workout suggestions so they validate input, return deliberate 4xx responses for invalid or unresolvable IDs, and never surface a 500 from a Mongoose cast error.
- Data tier decision: Add required-field validation to the `User`, `Team`, `Activity`, and `Workout` Mongoose schemas, and implement `src/scripts/seed.ts` to upsert representative, idempotent seed data without deleting unrelated existing documents.
- Activity tracking approach: `POST /api/activities` validates `userId`/`teamId` as existing documents before creating the record, computes `points` from `minutes`, and stamps `occurredAt`; `GET /api/activities` lists all created activities.
- Team management approach: `POST /api/teams` requires `name` and `mascot` (reject with 400 when missing), stores `members`, and `GET /api/teams` lists teams with members intact.
- Leaderboard approach: `GET /api/leaderboard` aggregates activity points per team, sorts descending, and returns `teamName`, `totalPoints`, and a 1-based `rank` per entry.
- Workout suggestions approach: `GET /api/workouts/suggestions/:userEmail` looks up the user by email (404 when not found), matches a workout `focus` to the user's `fitnessGoal` or recent activity type, and returns a `reason` explaining the match.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — currently red: the 4 model validation tests fail because required fields aren't enforced yet, and the seed idempotency test times out because `seed.ts` isn't implemented.
- API command: `npm run test:api --prefix octofit-tracker/backend` — currently skipped/failing: the `beforeAll` hook can't complete until the data tier is in place, so all 4 route-contract tests block.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — currently red: all 15 tests fail because `/teams`, `/leaderboard`, and `/workouts` only render the "Implementation pending" placeholder instead of real data, empty states, and accessible error alerts.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
