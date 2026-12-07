# Deploying the redesign

1. **Run the database migration first**: Supabase -> SQL Editor -> paste `supabase/migrations/001_redesign.sql` -> Run.
   (Adds `exam`, `bundle`, `download_count`, the `increment_download` function, and the `store_products` / `store_orders` tables with RLS.)
2. Cloudflare Pages settings stay the same: build command `npm run build`, output `dist`,
   env vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Push this branch. Cloudflare gives it a preview URL. When it looks right, merge to `main` for production.
4. In Creator Studio: set past papers' **Exam**, tick **Combined PDF** for CT weeks 1-8 / Management weeks 1-4 bundles, and list products under **Store**.

Known open items: the YouTube playlist id in `src/lib/constants.ts` looks truncated; Razorpay webhook/Edge Function to create `store_orders` rows is not built yet.
