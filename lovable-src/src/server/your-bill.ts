/**
 * Server path for /your-bill uploads.
 *
 * Implement as a TanStack Start server route at /api/your-bill (POST).
 *
 * HARD RULES
 * - Private Supabase bucket only. Name: bill-uploads. public = false.
 * - Never create or use a public bucket for bills.
 * - Email the original file plus first-pass summary to g.pelaez@us.leaseweb.com
 * - Do not invent a Leaseweb quote in the email subject.
 *
 * Suggested table bill_submissions:
 *   id uuid pk default gen_random_uuid()
 *   created_at timestamptz default now()
 *   name text not null
 *   company text not null
 *   email text not null
 *   filename text not null
 *   storage_path text not null
 *   mime_type text
 *   parse jsonb
 *   provider text
 *   monthly_total_usd numeric
 *   confidence text
 *
 * Upload path: {yyyy}/{mm}/{uuid}-{safeFilename}
 * Use supabaseAdmin (service role). No anon read on the bucket.
 * If Cloud email is available, send to g.pelaez@us.leaseweb.com with the summary
 * and a signed URL that expires in 7 days. If email is not configured, still
 * store the file privately and return 200 so the booth follow-up is not blocked.
 */
export const YOUR_BILL_TO = "g.pelaez@us.leaseweb.com";
export const BILL_BUCKET = "bill-uploads";
