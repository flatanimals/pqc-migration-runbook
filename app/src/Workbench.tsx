import {useQuery} from '@sanity/sdk-react'
import {Suspense, useState} from 'react'

import {ArticleEditor} from './ArticleEditor'
import {ArticleList} from './ArticleList'

interface CategoryCount {
  _id: string
  title: string
  count: number
}

interface RunbookStats {
  articles: number
  categories: number
  categoriesWithCounts: CategoryCount[]
}

// Live GROQ query: counts update as documents are created, edited, or published.
const STATS_QUERY = `{
  "articles": count(*[_type == "article"]),
  "categories": count(*[_type == "category"]),
  "categoriesWithCounts": *[_type == "category"] | order(title asc) {
    _id,
    title,
    "count": count(*[_type == "article" && references(^._id)])
  }
}`

function Stats({
  selectedCategory,
  onSelectCategory,
}: {
  selectedCategory: string | null
  onSelectCategory: (id: string | null) => void
}) {
  const {data} = useQuery<RunbookStats>({query: STATS_QUERY})

  return (
    <nav className="stats" aria-label="Categories">
      <button
        type="button"
        className={selectedCategory === null ? 'chip active' : 'chip'}
        onClick={() => onSelectCategory(null)}
      >
        All articles <span className="count">{data.articles}</span>
      </button>
      {data.categoriesWithCounts.map((category) => (
        <button
          key={category._id}
          type="button"
          className={selectedCategory === category._id ? 'chip active' : 'chip'}
          onClick={() => onSelectCategory(category._id)}
        >
          {category.title} <span className="count">{category.count}</span>
        </button>
      ))}
      <span className="muted small">{data.categories} categories</span>
    </nav>
  )
}

export function Workbench() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)

  return (
    <div className="shell">
      <header className="header">
        <div>
          <h1>PQC Runbook Workbench</h1>
          <p className="muted">Live editing with the Sanity App SDK</p>
        </div>
        <Suspense fallback={<span className="muted small">Loading counts…</span>}>
          <Stats selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
        </Suspense>
      </header>

      <main className="layout">
        <aside className="sidebar">
          <Suspense fallback={<p className="muted">Loading articles…</p>}>
            <ArticleList
              categoryId={selectedCategory}
              selectedId={selectedArticleId}
              onSelect={setSelectedArticleId}
            />
          </Suspense>
        </aside>

        <section className="editor">
          {selectedArticleId ? (
            <Suspense fallback={<p className="muted">Loading article…</p>}>
              <ArticleEditor key={selectedArticleId} documentId={selectedArticleId} />
            </Suspense>
          ) : (
            <p className="muted empty">Select an article to edit it.</p>
          )}
        </section>
      </main>
    </div>
  )
}
