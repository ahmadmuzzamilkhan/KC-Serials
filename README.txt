K&C Serials — Starter Prototype v8

Files:
- index.html: homepage
- detail.html: drama detail page (opens in a new browser tab from poster cards)
- admin.html: separate demo admin page
- styles.css: responsive Modern Blue & White styling
- app.js: prototype behaviour and localStorage demo data

What's included in this v7:
- Modern Blue & White responsive layout
- Removed all sample/demo dramas and stock poster images; new installs start empty
- Existing v7 sample records are filtered out automatically
- Hero background randomly layers up to 3 posters added through the admin form, angled with a soft blur/transparency, and rotates every 9 seconds
- Hero background stays clear until real drama posters are added
- Trending section with 5 manually selected items
- On small screens, Trending initially shows 4 posters (2x2); See More reveals the 5th poster and changes to See Less
- Poster labels show Country (Korean/Chinese) and the admin-entered episode label (e.g. "5 Episodes" or "Complete")
- Episode information is also shown on the detail page
- Latest dramas sorted by manually selected Upload Date
- Search by drama name and category navigation
- Poster click opens the detail page in a new tab
- Detail page includes synopsis, drama information, optional single Download button, Final Words and user reviews
- Demo admin dashboard can add/edit/delete dramas and choose up to 5 Trending dramas
- Demo ad settings for homepage and detail-page placements

IMPORTANT LIMITATIONS:
This is a FRONT-END DEMO only. It uses browser localStorage. Data is not shared between visitors/devices. The demo admin password is visible in app.js and is NOT secure. Ad code is saved as demo text and is NOT executed. There is no real Supabase database, secure authentication, server-side validation, cloud poster upload, production anti-spam, or backups. Do not publish this prototype as a production website or use it to collect real visitor reviews. Those parts must be connected to Supabase and secured before launch.

How to preview:
1. Extract the ZIP.
2. Open index.html in a modern browser.
3. Open admin.html separately for the demo dashboard.
4. Demo password: kc-demo

For production deployment, replace the localStorage/demo admin implementation with Supabase-backed data and authentication, and integrate Adsterra's approved ad snippets safely.
