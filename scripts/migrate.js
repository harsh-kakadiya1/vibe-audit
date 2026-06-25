const { neon } = require('@neondatabase/serverless');
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('Error: DATABASE_URL environment variable is not set in .env.local');
  process.exit(1);
}

const sql = neon(databaseUrl);

async function migrate() {
  console.log('Connecting to Neon database and running migrations...');

  try {
    // 1. Create profiles table
    await sql`
      CREATE TABLE IF NOT EXISTS public.profiles (
        id uuid PRIMARY KEY,
        email text NOT NULL,
        plan text NOT NULL DEFAULT 'free',
        is_admin boolean NOT NULL DEFAULT false,
        stripe_customer_id text,
        stripe_subscription_id text,
        scans_used_today integer NOT NULL DEFAULT 0,
        scans_reset_at timestamptz NOT NULL DEFAULT now(),
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `;
    // Ensure column exists for existing tables
    await sql`
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;
    `;
    await sql`
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS credits integer NOT NULL DEFAULT 0;
    `;
    console.log('✓ Profiles table checked/created.');

    // 2. Create sites table
    await sql`
      CREATE TABLE IF NOT EXISTS public.sites (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
        url text NOT NULL,
        label text,
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `;
    console.log('✓ Sites table checked/created.');

    // 3. Create scans table
    await sql`
      CREATE TABLE IF NOT EXISTS public.scans (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        site_id uuid REFERENCES public.sites(id) ON DELETE CASCADE,
        user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
        status text NOT NULL DEFAULT 'queued',
        security_score integer,
        seo_score integer,
        performance_score integer,
        gdpr_score integer,
        accessibility_score integer,
        overall_score integer,
        pages_crawled integer DEFAULT 0,
        started_at timestamptz,
        completed_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `;
    await sql`
      ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS gdpr_score integer;
    `;
    await sql`
      ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS accessibility_score integer;
    `;
    await sql`
      ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS geo_score integer;
    `;
    await sql`
      ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS scan_model text DEFAULT 'thinkfast';
    `;
    await sql`
      ALTER TABLE public.scans ADD COLUMN IF NOT EXISTS page_analysis_unlocked boolean NOT NULL DEFAULT false;
    `;
    console.log('✓ Scans table checked/created.');

    // 4. Create issues table
    await sql`
      CREATE TABLE IF NOT EXISTS public.issues (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        scan_id uuid REFERENCES public.scans(id) ON DELETE CASCADE,
        category text NOT NULL,
        severity text NOT NULL,
        title text NOT NULL,
        description text NOT NULL,
        affected_file text,
        affected_line integer,
        affected_url text,
        fix_prompt text NOT NULL,
        tool_hint text,
        is_resolved boolean NOT NULL DEFAULT false,
        resolved_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `;
    console.log('✓ Issues table checked/created.');

    // 5. Seed default admin profile for mock user
    await sql`
      INSERT INTO public.profiles (id, email, plan, is_admin)
      VALUES ('00000000-0000-0000-0000-000000000000', 'developer@example.com', 'pro', true)
      ON CONFLICT (id) DO UPDATE SET is_admin = true, plan = 'pro';
    `;
    console.log('✓ Mock administrator seeded.');

    console.log('Database migrations completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
