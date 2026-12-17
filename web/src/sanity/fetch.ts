import { cacheLife, cacheTag } from "next/cache";
import { client } from "./client";
import { ARTICLE_QUERY, ARTICLE_SLUGS_QUERY, ARTICLES_QUERY } from "./queries";

export async function getArticles() {
  "use cache";
  cacheLife("minutes");
  cacheTag("article", "category");
  return client.fetch(ARTICLES_QUERY);
}

export async function getArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("article", `article:${slug}`, "category");
  return client.fetch(ARTICLE_QUERY, { slug });
}

export async function getArticleSlugs() {
  return client.withConfig({ useCdn: false }).fetch(ARTICLE_SLUGS_QUERY);
}
