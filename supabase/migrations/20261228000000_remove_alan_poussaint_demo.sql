-- Alan Poussaint cancelled his network agreement. Scrub his name and
-- likeness from the already-seeded demo rows (databases seeded before the
-- 20260806140645 seed migration was amended). The demo operator persona is
-- reassigned to Jonathan Levinson, an existing roster operator.

UPDATE public.operators
SET name = 'Jonathan Levinson'
WHERE name = 'Alan Poussaint';

UPDATE public.team_members
SET name = 'Jonathan Levinson'
WHERE name = 'Alan Poussaint';

UPDATE public.engagements
SET operator_summary = operator_summary
      || jsonb_build_object(
           'name', 'Jonathan Levinson',
           'photo', '/assets/headshots/operator-jonathan-levinson.webp'
         )
WHERE operator_summary ->> 'name' = 'Alan Poussaint';

UPDATE public.engagements
SET updates = (
  SELECT COALESCE(
    jsonb_agg(
      CASE
        WHEN u ->> 'author' = 'Alan Poussaint'
          THEN u || jsonb_build_object('author', 'Jonathan Levinson')
        ELSE u
      END
    ),
    '[]'::jsonb
  )
  FROM jsonb_array_elements(updates) AS u
)
WHERE updates @> '[]'::jsonb
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements(updates) AS u
    WHERE u ->> 'author' = 'Alan Poussaint'
  );
