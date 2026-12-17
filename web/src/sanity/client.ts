import { createClient } from "next-sanity";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET!;

export const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-12-17",
  // Results are cached by Next.js and revalidated on publish (see /api/revalidate),
  // so read straight from the API to avoid refetching stale CDN data.
  useCdn: false, // Published content only; no token needed
});
