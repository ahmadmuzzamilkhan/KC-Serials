K&C Serials — v9 Supabase integration branch

Static site files:
- index.html: public homepage
- detail.html: public drama detail and visitor reviews
- admin.html: private admin dashboard (open /admin.html directly)
- styles.css: existing Modern Blue & White responsive design
- app.js: Supabase-backed site logic
- supabase-migration-v9.sql: view-count database migration

Supabase setup:
- Uses the project URL and publishable key configured in app.js. The publishable key is intended for browser use; never put a secret/service_role key in frontend code.
- Admin signs in with Supabase Auth. The user must also exist in public.admin_users.
- Drama data is stored in public.dramas.
- Visitor reviews are inserted as pending; admins approve/reject them.
- Ad placements are stored in public.ad_banners. Admin can enable/disable and update the two placements.
- Poster uploads use the public drama-posters bucket; storage policies should allow public reads and admin-only writes.

Before launch:
1. Run supabase-migration-v9.sql in Supabase SQL Editor.
2. Confirm Supabase Auth admin user email is verified/confirmed and is listed in public.admin_users.
3. Confirm Netlify deploy uses the v9-production branch only after testing/merging.
4. Test sign-in, poster upload, drama CRUD, review moderation, and both ad placements.
5. Paste only Adsterra-issued code into the admin dashboard. Ad code is executable third-party content; only trusted admins should edit it.

Security notes:
- Frontend publishable key is public by design. Database safety depends on RLS policies and the admin membership table.
- Never expose Supabase secret/service_role keys.
- Static-site hosting does not hide /admin.html; security is enforced by Supabase Auth and RLS, not by a secret URL.
- This branch is not production-certified until the migration and end-to-end tests are completed.