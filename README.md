# PQC Migration Runbook

A sample post-quantum cryptography (PQC) migration knowledge base built with Sanity, combining Sanity Studio, a Next.js frontend, a custom React workbench powered by the Sanity App SDK, and a Sanity Function for revalidation.

## Repository Structure

- `studio/` — Sanity Studio with `article` and `category` schemas (`http://localhost:3333`) and sample seed data in `studio/seed/pqc-runbook.ndjson`
- `web/` — Next.js App Router frontend using `@sanity/client` and Sanity TypeGen (`http://localhost:3000`)
- `app/` — Custom React workbench built with `@sanity/sdk-react` (`http://localhost:3334`), demonstrating `SanityApp`, `useQuery`, `useDocuments`, `useDocument`, `useDocumentProjection`, `useEditDocument`, `useApplyDocumentActions`, and `useDocumentSyncStatus`
- `functions/` — Sanity Blueprint function (`revalidate-web`) for on-demand web revalidation

## Getting Started

Install dependencies in each workspace:

```bash
(cd studio && npm install)
(cd web && npm install)
(cd app && npm install)
```

### Seed Sample Content (Optional)

Import the sample PQC runbook categories and articles into your Sanity dataset:

```bash
cd studio
npx sanity dataset import seed/pqc-runbook.ndjson production
```

### CORS for the App SDK Workbench

Allow the workbench origin with credentials on your Sanity project:

```bash
cd studio
npx sanity cors add http://localhost:3334 --credentials
```

### Run Everything Locally with `tmux`

From the repository root, launch `studio`, `web`, and `app` side by side in separate panes:

```bash
tmux new-session -d -s pqc -c "$PWD/studio" 'npm run dev' \
  \; split-window -h -c "$PWD/web" 'npm run dev' \
  \; split-window -v -c "$PWD/app" 'npm run dev' \
  \; select-layout even-horizontal \
  \; attach -t pqc
```

Tear down all three servers when done:

```bash
tmux kill-session -t pqc
```

## Local URLs

- **Sanity Studio:** `http://localhost:3333`
- **Next.js Web App:** `http://localhost:3000`
- **App SDK Workbench:** `http://localhost:3334` (or via Sanity Dashboard dev mode: `https://www.sanity.io/welcome?dev=http://localhost:3334`)
