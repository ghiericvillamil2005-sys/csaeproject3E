-- CSAE 104 Lab 7: notices table and CRUD queries (Supabase / PostgreSQL)
-- Run this file in the Supabase SQL Editor from top to bottom.

-- Step 1: check the PostgreSQL connection.
SELECT version();
SELECT now();

-- Step 2: list the tables currently in the public schema.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Rerun helper: allow the script to start from a clean table.
DROP TABLE IF EXISTS public.notices;

-- Step 3: create the table and its constraints.
CREATE TABLE public.notices (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT notices_title_check CHECK (length(trim(title)) > 0)
);

-- Step 4: inspect the primary key and title validation constraint.
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'public.notices'::regclass
ORDER BY conname;

-- Step 5: enable RLS. The Week 7 board still uses its in-memory API.
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- Step 6: insert demonstration rows.
INSERT INTO public.notices (title, message, pinned) VALUES
  ('Library hours extended', 'Open until 9 PM.', false),
  ('Foundation Day program', 'Gym, 8 AM.', true),
  ('Enrollment deadline', 'Submit forms by Friday.', true),
  ('Lost umbrella', 'Found near Room 102.', false);

-- Step 7: read and search the sample rows.
SELECT * FROM public.notices;

SELECT id, title
FROM public.notices
WHERE pinned = true
ORDER BY created_at DESC;

SELECT title
FROM public.notices
WHERE title ILIKE '%library%';

SELECT *
FROM public.notices
ORDER BY created_at DESC
LIMIT 3;

-- Update and delete examples.
UPDATE public.notices
SET pinned = false
WHERE title = 'Foundation Day program';

DELETE FROM public.notices
WHERE title = 'Lost umbrella';

-- These inserts are expected to fail. Uncomment and run them individually.
--
-- ERROR: null value in column "title" of relation "notices" violates not-null constraint
-- Rejected by the NOT NULL constraint on title (SQLSTATE 23502).
-- INSERT INTO public.notices (title, message)
-- VALUES (NULL, 'No title');
--
-- ERROR: new row for relation "notices" violates check constraint "notices_title_check"
-- Rejected by CHECK (length(trim(title)) > 0) (SQLSTATE 23514).
-- A space is not NULL, but trimming it produces an empty title.
-- INSERT INTO public.notices (title, message)
-- VALUES (' ', 'Blank title');

-- Restore the deleted sample row for the final table view.
INSERT INTO public.notices (title, message, pinned)
VALUES ('Lost umbrella', 'Found near Room 102.', false);

-- Challenge: find notices created during the last seven days.
SELECT id, title, created_at
FROM public.notices
WHERE created_at > now() - interval '7 days'
ORDER BY created_at DESC;
