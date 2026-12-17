import {defineBlueprint, defineDocumentFunction} from '@sanity/blueprints'

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'revalidate-web',
      displayName: 'Revalidate web app on publish',
      event: {
        // Published documents only (includeDrafts defaults to false), so this fires
        // on publish/unpublish/delete, not on every draft edit
        on: ['create', 'update', 'delete'],
        filter: '_type in ["article", "category"]',
        projection: '{_id, _type, "slug": slug.current}',
        resource: {type: 'dataset', id: 'p65z8ggl.production'},
      },
      // REVALIDATE_URL and SANITY_REVALIDATE_SECRET are set with
      // `npx sanity functions env add` — never put secrets in this file.
    }),
  ],
})
