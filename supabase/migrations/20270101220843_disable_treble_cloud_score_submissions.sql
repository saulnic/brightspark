-- Live Supabase migration applied on 2027-01-02 AEDT.
-- Disable Treble's former shared leaderboard API.
-- Historical score rows are intentionally retained, but not exposed to clients.
-- The updated Treble browser app keeps results in localStorage only.

DROP POLICY IF EXISTS "Public can submit Treble word counts"
  ON public.treble_leaderboard_entries;
DROP POLICY IF EXISTS "Public can view Treble word counts"
  ON public.treble_leaderboard_entries;

REVOKE ALL PRIVILEGES ON TABLE public.treble_leaderboard_entries
  FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.treble_ranks(text, date)
  FROM PUBLIC, anon, authenticated;
