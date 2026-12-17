# PQC Runbook Workbench

A minimal [Sanity App SDK](https://reference.sanity.io/_sanity/sdk-react) app for browsing and editing the PQC Migration Runbook articles stored in the same Sanity project and dataset as the Studio.

## Run

```bash
cd app
npm install
npm run dev
```

The dev server runs on http://localhost:3334 so it can run alongside the Studio (port 3333) and the Next.js web app (port 3000).

To use it inside the Sanity Dashboard (recommended, since the Dashboard handles sign-in), open:

https://www.sanity.io/welcome?dev=http://localhost:3334

Opened directly at http://localhost:3334, the app runs standalone and redirects to Sanity sign-in on first load.

The app's origin must be allowed under the project's CORS origins (with credentials) in Sanity Manage.

## What it demonstrates

| Hook / API | Where |
| --- | --- |
| ``SanityApp`` + ``Suspense`` | ``src/App.tsx`` wraps the app and shows a fallback while auth and data load |
| ``useQuery`` | ``src/Workbench.tsx`` live article/category counts; ``src/ArticleEditor.tsx`` category and related article titles |
| ``useDocuments`` | ``src/ArticleList.tsx`` lists ``article`` documents, optionally filtered by category |
| ``useDocument`` | Reads ``title`` and ``summary`` live |
| ``useDocumentProjection`` | Reads document ``_status`` to show draft/published state |
| ``useEditDocument`` | Edits ``title`` and ``summary`` with optimistic updates |
| ``useDocumentSyncStatus`` | Shows whether local edits have synced |
| ``useApplyDocumentActions`` + ``publishDocument`` / ``discardDocument`` | Publish or discard the draft from the app |

## Build

```bash
npm run build
```
