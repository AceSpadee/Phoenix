Ascend – Product & Tech Roadmap

Scope: Body-first MVP → full system with dynamic challenges, gating, and endgame progression.
Stack: Node + Express + MongoDB + React (Vite).
Status: V1 live (Body daily gen, spins, reroll, complete, recent, seed).

0) Current Snapshot (V1 ✅)

Models: Profile, Cluster, Section, Subsection, QuestTemplate, QuestInstance, Session.

Body daily gen: 3 weakest sections + 1 wildcard, beginner + calisthenics only.

Rerolls: Per-cluster spins, same-subsection swap, auto-reset at local midnight.

Complete: Tier multiplier, 25% XP if repeat subsection same day, updates Body + Section.

Recent: /api/body/recent.

Dev reset: POST /api/dev/reset-day (optionally {"wipeToday":true,"wipeSessions":true}).

Seed: Drops DB then seeds Body sections/subsections + beginner templates.

1) Near-Term (V1.x polish)
1.1 — Persisted UX + History (ship next)

 Accept / Pin (frontend): wire to /api/quests/accept, /api/quests/pin.

 History API (Body): GET /api/body/history?days=90
Response (min):

{
  "sessions":[{"id":"...","when":"ISO","cluster":"Body","sectionKey":"strength","subsectionKey":"pushups","title":"...","status":"Completed","xp":13}],
  "byDay":{"YYYY-MM-DD":{"completed":2,"all":3}},
  "totals":{"completedCount":42,"allCount":55,"xp":534}
}


 History page: replace mock generator with live API (heatmap, compare-weeks, timeline).

DoD: Refresh shows accepted/pinned; History visuals reflect real data across 30–90 days.

1.2 — QoL

 Optional “Reroll all” (cost 4 spins); or hide until larger pools.

 Completion notes (UI textarea → pass notes to /api/body/complete).

 Extra achievements (e.g., first Strength level-up).

 Indexes hardened: unique on QuestInstance(dateKey, clusterKey, sectionKey) (we currently guard; index makes it bulletproof).

DoD: Smooth UX; no accidental dupes; notes saved.

1.3 — Admin-lite & Ops

 Protected endpoints for template CRUD (seedless evolution).

 Multi-user ready schemas (add userId fields; still single-user in practice).

 Basic structured error logging & request log toggle.

DoD: Template pools editable without reseeding; shapes support future multi-user.

2) Core Gameplay Expansion (V2 series)
2.1 — Equipment Pool (off but ready)

 Add equipment quest templates behind a feature flag.

 Settings flag Profile.preferences.body.equipmentMode = 'calisthenics'|'equipment'.

 Daily gen filters by mode; for now default calisthenics.

DoD: Can turn on equipment without code changes; still default off.

2.2 — Difficulty System v1

 Templates tagged difficulty: beginner|standard|elite.

 Profile target difficulty (start beginner only; scaffolding in place).

 XP table finalized (we already support tier multipliers).

DoD: Engine enforces difficulty pool; visible in quest cards.

2.3 — Gating Rules (foundation)

 Represent rules:

Section level-up (future): must finish all subsections once (config on Section).

Cluster level-up (future): must finish all sections once.

Specialized Skills: locked until certain Section/Cluster levels.

Capstone: locked by Body level requirement.

 Store per-entity requirements[] with {type, target, value}.

 New endpoint GET /api/body/locks → which sections/subsections are locked + reasons.

 Daily gen to skip locked items.

DoD: Locks visible; daily gen respects locks (even if many still unmet).

2.4 — Warm-up & Safety Hints

 Template flag warmupRecommended, surfaced in UI (already displayed).

 Placeholder safety copy (no medical claims).

3) Personalization (V3)

 Preferences: preferred sections ordering, exclusion list, equipment mode, time window, timezone, contraindications (tags to avoid).

 Daily algorithm upgrade: “weakest 3 + wildcard” with preferred override (if preferred is duplicate, pick next weakest).

 Spinner economy tuning (variable spin costs by rarity/difficulty, optional).

DoD: Preferences materially influence today’s draw; explain “Why this quest”.

4) Multi-user & Auth (V4)

 Auth (JWT or session), Users collection.

 Add userId to all persisted docs; indexes partitioned by user.

 Simple rate limiting & CORS tightening.

 Seed path for per-user bootstrap.

DoD: Two users can run independently on same DB; routes require auth.

5) Mind / Spirit / Knowledge Bring-up (V5)

 Data models mirror Body (Sections/Subsections tuned to each).

 Initial beginner templates for each.

 Daily gen expands to 4 clusters but only shows built ones in UI.

 Overall Gate ring and “weakest clusters” logic already supports this.

DoD: At least one additional cluster generates & completes like Body.

6) History & Analytics Pro (V6)

 Server-side streak calculation + return in History API.

 Section/Cluster progress over time endpoints.

 CSV export (already on client; add server export if needed).

 (Optional) Leaderboards (local only; no PII).

DoD: History page is fully live: streaks, XP totals, trends, export.

7) Admin Console (V7)

 Secure UI for Templates & Sections (create/edit/retire).

 A/B test flags for algorithms.

 Content validation (e.g., ensures at least N variants per subsection).

DoD: You can grow content libraries without touching code or reseeding.

8) Mobile & Notifications (V8)

 Push / email reminders for reset, streak-save nudges.

 React Native client (reuse APIs).

 Deep link to “Today’s quests”.

DoD: Opt-in reminders; minimal mobile parity for Daily + Complete.

9) Deployment & Reliability (V9)

 Docker Compose (api, mongo, client).

 Staging env; nightly backup for Mongo; restore docs.

 Uptime health checks; structured logs; error alerting.

 Index review & performance pass.

DoD: One-command up; backups proven; stable under realistic load.

Endgame Mechanics (Design Targets)

No level cap; scaled XP; no streak XP bonus.

Section level-up rule: must complete every subsection (at least once) to level section.

Cluster level-up rule: must complete every section (at least once) to level cluster.

Specialized skills locked by prerequisites (section levels).

Capstone gated by overall Body level.

Dynamic challenge generators (future): auto-detect effort → adapts reps/sets; tiered rewards (harder ⇒ more XP).

Equipment pool and calisthenics pool co-exist; user toggles.

Spins are per-cluster; rerolls preserve subsection; cost tuning later.

Backlog: API Additions (running list)

GET /api/body/history?days=&from=&to=&q=&status=&section=

GET /api/body/locks

POST /api/quests/accept { questId, accept } (exists)

POST /api/quests/pin { questId, pin } (exists)

POST /api/quests/reroll { questId } (exists)

POST /api/body/complete { questId, tier, notes } (exists)

GET /api/admin/templates / POST /api/admin/templates (later)

POST /api/dev/reset-day { wipeToday?, wipeSessions? } (exists)

Backlog: Data Model Notes

Add requirements[] to Section/Subsection/Template (lock reasons).

Add userId columns everywhere (multi-user readiness).

Ensure unique indexes:

QuestInstance(dateKey, clusterKey, sectionKey) (or subsectionKey).

Session(questId) for idempotency on complete.

Template fields ready for expansion: effortModel, tags, contraindications.

Developer Cheatsheet

Seed (drops DB):

npm run seed:all


Dev reset day (rebuild today’s state/spins):

POST http://localhost:3001/api/dev/reset-day
Body: {"wipeToday":true,"wipeSessions":false}


Check today’s quests:

GET  http://localhost:3001/api/quests/today?cluster=Body


Reroll one:

POST http://localhost:3001/api/quests/reroll
{"questId":"<id>"}


Complete:

POST http://localhost:3001/api/body/complete
{"questId":"<id>","tier":"basic","notes":""}