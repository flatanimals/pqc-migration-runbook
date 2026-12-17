import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { getArticle, getArticleSlugs } from "@/sanity/fetch";
import { urlFor } from "@/sanity/image";

const components: PortableTextComponents = {
  types: {
    image: ({ value }) =>
      value?.asset ? (
        <Image
          src={urlFor(value).width(1200).auto("format").url()}
          alt={value.alt ?? ""}
          width={1200}
          height={675}
          className="my-6 h-auto w-full rounded"
        />
      ) : null,
  },
};

export async function generateStaticParams() {
  return getArticleSlugs();
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  return { title: article?.title, description: article?.summary ?? undefined };
}

export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← All articles
      </Link>
      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>
    </main>
  );
}

function ArticleSkeleton() {
  return (
    <div className="mt-8 animate-pulse space-y-4" aria-hidden>
      <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-10 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-5 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-5 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}

async function ArticleContent({ params }: { params: PageProps<"/articles/[slug]">["params"] }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <>
      {article.category && (
        <p className="mt-8 text-xs uppercase tracking-wide text-zinc-500">{article.category}</p>
      )}
      <h1 className="mb-4 text-4xl font-bold">{article.title}</h1>
      {article.summary && <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">{article.summary}</p>}
      <article className="space-y-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold">
        {Array.isArray(article.body) && <PortableText value={article.body} components={components} />}
      </article>
      {article.related && article.related.length > 0 && (
        <aside className="mt-12 border-t pt-6">
          <h2 className="mb-3 font-semibold">Related articles</h2>
          <ul className="space-y-1">
            {article.related.map((r) => (
              <li key={r._id}>
                <Link href={`/articles/${r.slug}`} className="hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </>
  );
}
