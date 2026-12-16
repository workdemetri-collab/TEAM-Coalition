/**
 * This config is used to configure your Sanity Studio.
 * Learn more: https://www.sanity.io/docs/configuration
 */

import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './src/schemaTypes'
import {structure} from './src/structure'
import {unsplashImageAsset} from 'sanity-plugin-asset-source-unsplash'
import {
  presentationTool,
  defineDocuments,
  defineLocations,
  type DocumentLocation,
} from 'sanity/presentation'
import {assist} from '@sanity/assist'

// Environment variables for project configuration
const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'your-projectID'
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

// URL for preview functionality, defaults to localhost:3000 if not set
const SANITY_STUDIO_PREVIEW_URL = process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:3000'

// Define the home location for the presentation tool
const homeLocation = {
  title: 'Home',
  href: '/',
} satisfies DocumentLocation

// resolveHref() is a convenience function that resolves the URL
// path for different document types and used in the presentation tool.
function resolveHref(documentType?: string, slug?: string): string | undefined {
  switch (documentType) {
    case 'post':
      return slug ? `/posts/${slug}` : undefined
    case 'page':
      return slug ? `/${slug}` : undefined
    default:
      console.warn('Invalid document type:', documentType)
      return undefined
  }
}

// Main Sanity configuration
export default defineConfig({
  name: 'default',
  title: 'TEAM Coalition',

  projectId,
  dataset,

  plugins: [
    // Presentation tool configuration for Visual Editing
    presentationTool({
      previewUrl: {
        origin: SANITY_STUDIO_PREVIEW_URL,
        previewMode: {
          enable: '/api/draft-mode/enable',
        },
      },
      resolve: {
        // The Main Document Resolver API provides a method of resolving a main document from a given route or route pattern. https://www.sanity.io/docs/visual-editing/presentation-resolver-api#57720a5678d9
        mainDocuments: defineDocuments([
          {
            route: '/',
            filter: `_type == "settings" && _id == "siteSettings"`,
          },
          // Posts first, so "/posts/x" is not mistaken for a two-level page
          {
            route: '/posts/:slug',
            filter: `_type == "post" && slug.current == $slug || _id == $slug`,
          },
          // Fans Don't Let Fans Drive Drunk section: venues, pages, league pages and standings
          {
            route: '/fdlfdd/:a/standings',
            filter: `_type == "fdStandings" && league == $a`,
          },
          {
            route: '/fdlfdd/:a',
            filter: `(_type == "fdLeague" && slug == $a) || (_type in ["fdVenue", "fdPage"] && path == $a)`,
          },
          {
            route: '/fdlfdd/:a/:b',
            filter: `_type in ["fdVenue", "fdPage"] && path == $a + "/" + $b`,
          },
          {
            route: '/fdlfdd/:a/:b/:c',
            filter: `_type in ["fdVenue", "fdPage"] && path == $a + "/" + $b + "/" + $c`,
          },
          // Pages can be nested (for example "training/state-laws"), so match up to four levels
          {
            route: '/:a',
            filter: `_type == "page" && slug.current == $a || _id == $a`,
          },
          {
            route: '/:a/:b',
            filter: `_type == "page" && slug.current == $a + "/" + $b`,
          },
          {
            route: '/:a/:b/:c',
            filter: `_type == "page" && slug.current == $a + "/" + $b + "/" + $c`,
          },
          {
            route: '/:a/:b/:c/:d',
            filter: `_type == "page" && slug.current == $a + "/" + $b + "/" + $c + "/" + $d`,
          },
        ]),
        // Locations Resolver API allows you to define where data is being used in your application. https://www.sanity.io/docs/visual-editing/presentation-resolver-api#8d8bca7bfcd7
        locations: {
          settings: defineLocations({
            locations: [homeLocation],
            message: 'This document is used on all pages',
            tone: 'positive',
          }),
          page: defineLocations({
            select: {
              name: 'name',
              slug: 'slug.current',
            },
            resolve: (doc) => ({
              locations: [
                {
                  title: doc?.name || 'Untitled',
                  href: resolveHref('page', doc?.slug)!,
                },
              ],
            }),
          }),
          fdVenue: defineLocations({
            select: {title: 'title', path: 'path'},
            resolve: (doc) => ({locations: [{title: doc?.title || 'Untitled', href: `/fdlfdd/${doc?.path}`}]}),
          }),
          fdPage: defineLocations({
            select: {title: 'title', path: 'path'},
            resolve: (doc) => ({locations: [{title: doc?.title || 'Untitled', href: `/fdlfdd/${doc?.path}`}]}),
          }),
          fdLeague: defineLocations({
            select: {title: 'title', slug: 'slug'},
            resolve: (doc) => ({locations: [{title: doc?.title || 'Untitled', href: `/fdlfdd/${doc?.slug}`}]}),
          }),
          fdStandings: defineLocations({
            select: {league: 'league'},
            resolve: (doc) => ({locations: [{title: `${String(doc?.league || '').toUpperCase()} standings`, href: `/fdlfdd/${doc?.league}/standings`}]}),
          }),
          post: defineLocations({
            select: {
              title: 'title',
              slug: 'slug.current',
            },
            resolve: (doc) => ({
              locations: [
                {
                  title: doc?.title || 'Untitled',
                  href: resolveHref('post', doc?.slug)!,
                },
                {
                  title: 'Home',
                  href: '/',
                } satisfies DocumentLocation,
              ].filter(Boolean) as DocumentLocation[],
            }),
          }),
        },
      },
    }),
    structureTool({
      structure, // Custom studio structure configuration, imported from ./src/structure.ts
    }),
    // Additional plugins for enhanced functionality
    unsplashImageAsset(),
    assist(),
    visionTool(),
  ],

  // Schema configuration, imported from ./src/schemaTypes/index.ts
  schema: {
    types: schemaTypes,
  },
})
