import Link from "next/link";
import { getArticles } from "@/sanity/fetch";

export default async function HomePage() {
  const articles = await getArticles();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="mb-2 text-4xl font-bold">PQC Migration Runbook</h1>
      <p className="mb-10 text-zinc-600 dark:text-zinc-400">
        Guides for moving to post-quantum cryptography.
      </p>
      <ul className="space-y-6">
        {articles.map((article) => (
          <li key={article._id}>
            {article.category && (
              <p className="text-xs uppercase tracking-wide text-zinc-500">{article.category}</p>
            )}
            <Link href={`/articles/${article.slug}`} className="text-xl font-semibold hover:underline">
              {article.title}
            </Link>
            {article.summary && <p className="mt-1 text-zinc-600 dark:text-zinc-400">{article.summary}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}
