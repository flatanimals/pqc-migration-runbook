import {
  discardDocument,
  publishDocument,
  useApplyDocumentActions,
  useDocument,
  useDocumentProjection,
  useDocumentSyncStatus,
  useEditDocument,
  useQuery,
} from '@sanity/sdk-react'
import {useId, useState} from 'react'

import {articleHandle} from './ArticleList'

interface ArticleMeta {
  categoryTitle: string | null
  related: {title: string}[] | null
}

const META_QUERY = `*[_id == $id][0]{
  "categoryTitle": category->title,
  "related": relatedArticles[]->{title}
}`

function StringField({
  documentId,
  path,
  label,
  multiline = false,
}: {
  documentId: string
  path: 'title' | 'summary'
  label: string
  multiline?: boolean
}) {
  const handle = articleHandle(documentId)
  const {data: value} = useDocument<string>({...handle, path})
  // Edits are applied optimistically to local state, then synced to the draft.
  const edit = useEditDocument<string>({...handle, path})
  const id = useId()

  const onChange = (next: string) => {
    void edit(next)
  }

  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">{label}</span>
      {multiline ? (
        <textarea id={id} rows={3} value={value ?? ''} onChange={(e) => onChange(e.currentTarget.value)} />
      ) : (
        <input id={id} type="text" value={value ?? ''} onChange={(e) => onChange(e.currentTarget.value)} />
      )}
    </label>
  )
}

export function ArticleEditor({documentId}: {documentId: string}) {
  const handle = articleHandle(documentId)
  const {data: title} = useDocument<string>({...handle, path: 'title'})
  const {data: projection} = useDocumentProjection<Record<string, never>>({...handle, projection: '{}'})
  const isSynced = useDocumentSyncStatus(handle)
  const apply = useApplyDocumentActions()
  const [actionError, setActionError] = useState<string | null>(null)

  const {data: meta} = useQuery<ArticleMeta | null>({
    query: META_QUERY,
    params: {id: documentId},
  })

  const hasDraft = Boolean(projection._status?.lastEditedDraftAt)
  const hasPublished = Boolean(projection._status?.lastEditedPublishedAt)

  const run = async (action: ReturnType<typeof publishDocument> | ReturnType<typeof discardDocument>) => {
    setActionError(null)
    try {
      await apply(action)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error))
    }
  }

  return (
    <article className="editor-card">
      <div className="editor-header">
        <div>
          <h2>{title || 'Untitled'}</h2>
          <p className="muted small">
            {meta?.categoryTitle ?? 'Uncategorized'} · <code>{documentId}</code>
          </p>
        </div>
        <div className="status">
          {hasDraft && <span className="badge draft">Unpublished changes</span>}
          {hasPublished && !hasDraft && <span className="badge published">Published</span>}
          <span className="muted small">{isSynced ? 'Synced' : 'Saving…'}</span>
        </div>
      </div>

      <StringField documentId={documentId} path="title" label="Title" />
      <StringField documentId={documentId} path="summary" label="Summary" multiline />

      {meta?.related && meta.related.length > 0 && (
        <p className="muted small">Related: {meta.related.map((r) => r.title).join(', ')}</p>
      )}

      <div className="actions">
        <button type="button" className="primary" disabled={!hasDraft} onClick={() => void run(publishDocument(handle))}>
          Publish
        </button>
        <button
          type="button"
          className="secondary"
          disabled={!hasDraft}
          onClick={() => void run(discardDocument(handle))}
        >
          Discard draft
        </button>
      </div>
      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}
    </article>
  )
}
