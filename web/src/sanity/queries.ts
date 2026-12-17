import { defineQuery } from "next-sanity";

export const ARTICLES_QUERY = defineQuery(`
  *[_type == "article" && defined(slug.current)] | order(title asc){
    _id,
    title,
    "slug": slug.current,
    summary,
    "category": category->title
  }
`);

export const ARTICLE_QUERY = defineQuery(`
  *[_type == "article" && slug.current == $slug][0]{
    _id,
    title,
    summary,
    _updatedAt,
    "category": category->title,
    body,
    "related": relatedArticles[]->{ _id, title, "slug": slug.current }
  }
`);

export const ARTICLE_SLUGS_QUERY = defineQuery(`
  *[_type == "article" && defined(slug.current)]{ "slug": slug.current }
`);
