import {
  createDocumentHandle,
  type DocumentHandle,
  useDocument,
  useDocumentProjection,
  useDocuments,
} from '@sanity/sdk-react'
import {Suspense} from 'react'

const ARTICLE_TYPE = 'article'

export function articleHandle(documentId: string): DocumentHandle<typeof ARTICLE_TYPE> {
  return createDocumentHandle({documentId, documentType: ARTICLE_TYPE})
}

function ArticleListItem({
  handle,
  selected,
  onSelect,
}: {
  handle: DocumentHandle
  selected: boolean
  onSelect: (documentId: string) => void
}) {
  // useDocument subscribes to a single field and re-renders live as it changes.
  const {data: title} = useDocument<string>({...handle, path: 'title'})
  const {data: summary} = useDocument<string>({...handle, path: 'summary'})
  // The projection result includes _status, which tells us whether a draft exists.
  const {data} = useDocumentProjection<{summary?: string}>({...handle, projection: '{summary}'})
  const hasDraft = Boolean(data._status?.lastEditedDraftAt)

  return (
    <li>
      <button
        type="button"
        className={selected ? 'article-item selected' : 'article-item'}
        aria-current={selected ? 'true' : undefined}
        onClick={() => onSelect(handle.documentId)}
      >
        <span className="article-title">
          {title || 'Untitled'}
          {hasDraft && <span className="badge draft">Draft</span>}
        </span>
        {summary && <span className="article-summary">{summary}</span>}
      </button>
    </li>
  )
}

export function ArticleList({
  categoryId,
  selectedId,
  onSelect,
}: {
  categoryId: string | null
  selectedId: string | null
  onSelect: (documentId: string) => void
}) {
  const {data: articles, count, hasMore, loadMore} = useDocuments({
    documentType: ARTICLE_TYPE,
    filter: categoryId ? 'category._ref == $categoryId' : undefined,
    params: categoryId ? {categoryId} : undefined,
    orderings: [{field: 'title', direction: 'asc'}],
  })

  return (
    <div>
      <h2 className="sidebar-heading">
        Articles <span className="count">{count}</span>
      </h2>
      {articles.length === 0 ? (
        <p className="muted">No articles in this category.</p>
      ) : (
        <ul className="article-list">
          {articles.map((handle) => (
            <Suspense key={handle.documentId} fallback={<li className="muted">Loading…</li>}>
              <ArticleListItem
                handle={handle}
                selected={handle.documentId === selectedId}
                onSelect={onSelect}
              />
            </Suspense>
          ))}
        </ul>
      )}
      {hasMore && (
        <button type="button" className="secondary" onClick={loadMore}>
          Load more
        </button>
      )}
    </div>
  )
}
