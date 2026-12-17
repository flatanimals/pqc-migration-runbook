import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

// Only tags we actually assign in src/sanity/fetch.ts
const ALLOWED_TAG = /^(article|category)(:[a-z0-9-]+)?$/;

function isAuthorized(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  const header = req.headers.get("authorization") ?? "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice("Bearer ".length));
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = body?.tags;
  if (!Array.isArray(tags) || tags.length === 0 || !tags.every((t) => typeof t === "string" && ALLOWED_TAG.test(t))) {
    return new NextResponse("Invalid tags", { status: 400 });
  }

  // expire: 0 → the next request fetches fresh content instead of serving stale
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: tags });
}
