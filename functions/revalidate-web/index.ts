import {documentEventHandler} from '@sanity/functions'

interface EventData {
  _id: string
  _type: 'article' | 'category'
  slug?: string | null
}

// Must match the cacheTag() calls in web/src/sanity/fetch.ts
function tagsFor({_type, slug}: EventData): string[] {
  if (_type === 'article') return slug ? ['article', `article:${slug}`] : ['article']
  return ['category']
}

export const handler = documentEventHandler<EventData>(async ({event}) => {
  const url = process.env.REVALIDATE_URL
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!url || !secret) throw new Error('REVALIDATE_URL and SANITY_REVALIDATE_SECRET must be set')

  const tags = tagsFor(event.data)
  const res = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Authorization: `Bearer ${secret}`},
    body: JSON.stringify({tags}),
  })

  if (!res.ok) {
    throw new Error(`Revalidation failed for ${event.data._id}: ${res.status} ${await res.text()}`)
  }
  console.log(`Revalidated ${tags.join(', ')} for ${event.data._id}`)
})
