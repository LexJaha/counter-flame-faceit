# CounterFlame Competitive Platform

This repository contains the Next.js frontend and the first database foundation for an independent competitive platform for Counter Flame.

## Important: no official game API
The game has no supported API connected to this project. The platform therefore cannot truthfully fetch live game state, prove that a match happened, or detect cheating from game telemetry. Match evidence is player-submitted and AI/OCR is advisory. Conflicting or low-confidence evidence must go to human review.

## Platform domains
- Accounts and player profiles
- Separate seasonal ratings for 1v1, 2v2, 3v3, 4v4 and 5v5
- Match rooms and six-digit invite codes
- Match queue foundation
- Teams and team membership
- Match participants, evidence and review status
- Rating ledger for auditable Elo changes
- Seasons, tournaments, tournament brackets and entries
- Friends, notifications and challenges
- Clubs, achievements and player achievements
- Player reports and administrative audit log

## Database setup
1. Open the Supabase project linked to this app.
2. Review `supabase/migrations/202612250001_competitive_platform.sql`.
3. Apply it in a development/staging project first using Supabase SQL Editor or Supabase CLI.
4. Create an active season row before testing queue entry. Queue RPC intentionally refuses to queue players if no active season exists.
5. Configure Supabase Storage buckets and policies for match evidence and profile avatars before enabling uploads.
6. Keep the Supabase service-role key server-only. Never put it in a `NEXT_PUBLIC_*` variable.

The migration creates tables, indexes, profile bootstrap trigger, basic RLS read policies, and RPCs for joining/leaving a queue and creating a private room. It does not create a production matchmaking allocator, AI verification service, tournament scheduler, or Elo settlement worker. Those must be implemented as trusted server-side jobs before ranked play is opened.

## Security invariants
- A browser client must never write Elo/rating ledger rows, set admin privileges, or mark a match verified.
- A screenshot is not proof of anti-cheat integrity.
- A match result is ranked only after review and trusted server-side settlement.
- Do not display fake queue counts, fake players, or fabricated rankings.
- Rate-limit room creation, evidence uploads, reports and friend requests.
- Use signed upload URLs and private evidence storage.

## Local development
```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Required environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy anon key)

Do not commit secrets or service-role credentials.
