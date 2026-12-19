# Move Med U

The blog uses static Next.js pages. The mobile app opens the public library at
`https://www.mmptperformance.com/blog` on demand. Deploy the website and check
that URL before releasing the mobile change. There is no separate app content store.

## Publishing

Add one article in `content/move-med-u/<slug>.json`. Use paragraphs, headings
and lists following the existing files. Store images in `public/images/move-med-u`
with descriptive alternative text. Only add an approved article to
`content/move-med-u/index.json`, newest first. Provide an ISO publication date,
title, description, topic, author and estimated reading time. Keep private drafts
outside the site. Existing Durable slugs include repeated hyphens. Preserve them.

Run `npm run lint`, `npm run build` and `node --test tests/move-med-u.test.mjs`.
Check navigation and article reading on a phone. Publish through the normal
website deployment workflow. After launch, verify the former non-www URLs
redirect to their matching www pages, submit the updated sitemap to Search
Console and check indexing and 404s. The website must be released first.

## Editorial review

The 29 historical routes use Durable publication dates. Review clinical content,
sources and image rights before release. The band warm-up was video-only and now
uses a text version from MMPT's exercise sheet.
The hip mobility and elbow isometrics articles retain the written content without
video. Removed channel references from the throwing checklist and in-season article.
No automatic URL rewrites, credentials, new CMS or analytics integrations are needed.

## Topic navigation and tables

The library uses Underline with a red line beneath the active topic. In app/blog/Library.tsx, the data-look
attribute on the topic group accepts "line", "sprint" or "stats" for
Underline, Angled tabs and Stat tiles. All three share one search and topic state.

ArticleChart renders the six tables from title, kind, columns and rows.
For two columns use pair. For side-by-side comparisons use compare.
The grades layout supports bullet lists, and ArmCareRoutines renders two read-only sessions with the app’s block labels, counts and exercise prescriptions.
The original seven screenshots are kept separately for editorial reference.
The article pages use native tables and include three photos.

## Migration notes

- The hamstring table corrects a duplicated Grade II label for the complete
  tear row to Grade III, consistent with [MedlinePlus](https://medlineplus.gov/ency/patientinstructions/000551.htm).
  The return timelines were retained.
- Routine 2 in the in-season arm care article pairs D1 Flexion with D2 Flexion.

The two sessions use public MMPT exercise videos. Store only the reviewed
filename from the public exercise-videos bucket on each exercise. The shared
video dialog mounts the selected MP4 on demand. No athlete data, logged-in
session or access token is used. Verify the title, range and playback for new
clips. Routine 2 uses the 0–90 degree Scap Angel.

## Dynamic Warm-up Prior to Throwing

The single Warm-up/Activation session is a static copy of the active Platform
template "Dynamic Precision Arm Care - Fixed Warm-up/Activation" used by
Mobile for baseball. Preserve the order of the 11 pre_throw_band entries.
Refresh the exercises, prescriptions and public video filenames together if
the shared template changes. This article never queries athlete assignments.
