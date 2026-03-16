# HireFT Backend Engineering Assessment

A clean REST API for a Job Board where companies post jobs and candidates apply.

## Stack

- Node.js + Express
- Embedded file-based NoSQL datastore (`nedb-promises`)
- Validation with `zod`

## Project Structure

```txt
src/
  app.js
  server.js
  config/
  constants/
  db/
  errors/
  middleware/
  routes/
  services/
  utils/
  validators/
test/
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
copy .env.example .env
```

3. Initialize datastore indexes:

```bash
npm run db:init
```

4. Seed sample data:

```bash
npm run db:seed
```

5. Start server:

```bash
npm start
```

Server runs at `http://localhost:3000` by default.

## Environment Variables

- `PORT`: API port (default `3000`)
- `DB_PATH`: datastore base path (default `./data/app.db`)

## Data Model

### Job

- `id` (UUID)
- `title`
- `companyName`
- `location`
- `description`
- `status` (`open` | `closed`)
- `createdAt`, `updatedAt`

### Application

- `id` (UUID)
- `jobId` (references Job)
- `applicantName`
- `email` (normalized to lowercase)
- `resumeUrl`
- `status` (`pending` | `reviewed` | `accepted` | `rejected`)
- `jobEmailKey` (derived: `${jobId}:${email}` for uniqueness)
- `createdAt`, `updatedAt`

## API Endpoints

### Jobs

- `POST /jobs` - Create job
- `GET /jobs` - List open jobs (`?search=` supported, pagination with `?page=&limit=`)
- `GET /jobs/:id` - Get one job
- `PATCH /jobs/:id` - Update job fields or close job
- `DELETE /jobs/:id` - Delete only if no applications exist

### Applications

- `POST /jobs/:id/applications` - Apply to job
- `GET /jobs/:id/applications` - List applications for a job
- `GET /applications/:id` - Get one application
- `PATCH /applications/:id/status` - Move to next status

## Business Rules Implemented

- Duplicate applications are blocked for same `jobId + email`
- Applications to closed jobs are rejected
- Status transitions are strictly linear and server-enforced:
  - `pending -> reviewed -> accepted -> rejected`
  - No reverse or skipped transitions
- Job deletion fails when related applications exist
- All required inputs are validated with clear `400` errors
- All responses are consistent JSON with either:
  - `{ "data": ... }`
  - `{ "error": "..." }`

## Tests (Bonus)

Run:

```bash
npm test
```

Covers at least 3 flows:

1. Create job
2. Jobs pagination response
3. Apply to job + duplicate prevention
4. Invalid status transition rejection

## Simple Frontend (Bonus)

- A lightweight UI is available at `/` (served from `public/index.html`)
- Includes:
  - Open jobs listing with search
  - Job selection + application form submission using `fetch`

## Deployment (Bonus)

This project is deployment-ready for Render.

### Render (using `render.yaml`)

1. Push this project to GitHub.
2. In Render, choose **New +** -> **Blueprint**.
3. Connect your repository.
4. Render will detect `render.yaml` and create the web service.
5. Deploy.

After deployment:

- Health check: `GET /health`
- API root frontend: `GET /`

### Important note about persistence

- The current datastore is file-based (`nedb-promises`) and writes to `DB_PATH`.
- On free cloud instances, local filesystem may be ephemeral, so data can reset on redeploy/restart.
- For production-grade persistence, move to a managed database (e.g., PostgreSQL/MongoDB).

## Trade-offs / Improvements

- Used embedded NoSQL for quick local setup and zero external dependencies.
- For production scale, migrate to PostgreSQL + transactional constraints + richer query indexing.
- Add auth/authorization around recruiter actions.
- Add richer frontend validation and recruiter views.
- Expand integration and edge-case test coverage.
