# Final Fantasy Tactics Advance — Guide specification

## Play through Ivalice

- Start at the snowball fight and follow the numbered story missions, between-story stops, and postgame. A chapter picker and the next unchecked mission resume the route without closing the current chapter. The first visit explains laws, inventory protection, and how to follow the map placement plan.
- Inside a mission, put acquisition checkboxes and warnings before strategy and before the action that can lose them. Keep battle preparation, plot-neutral tactics, enemies, job and item requirements, and reward details on the same card. Enemies and equipment open in place; the separate encyclopedia is for independent lookup. Completed missions keep their information available.
- Keep calendar dates, pub eligibility, clan skills, dispatch targets and time, and required mission items on the mission card. A mission cannot appear earlier in the recommended route than a listed prerequisite or obtainable required item. Mark reusable mission requirements separately from spent ones. Do not use the completion of a mission to infer a steal or recruit.
- Preview placement decisions before placing the location tile: distinguish the particular Perfect Ivalice arrangement from the game’s general adjacency rules. Show which arrangement requires the one-time Tulwar steal. Show recruitment and mission-item pitfalls at the step where they affect the player.
- On a fresh visit, keep story outcome and late identities behind an intentional reveal. Show tactical and acquisition instructions without requiring the player to read the plot.

## Field reference and visual language

An Ivalice clan ledger: parchment, warm inks and brass in light mode; indigo cloth, muted metallic accents and legible ink in dark mode. Progress and danger use distinct labels, not color alone. Keep the mission sequence separate from the full mission, capture, Blue Magic, equipment, bestiary, job, and town-shop lookup tables. Search from any view with Ctrl/Cmd+K; mission results open the specific walkthrough card, gear/job results open their lookup, and acquisition matches use the shared tracking state. Use native disclosures and dialogs; on narrow screens place mission labels and controls above the tactical copy.

## Editions and progression

The guide targets the English-language Game Boy Advance release. The 300 numbered missions, including postgame, are the single-player completion track. Link-only activities and regional bonus distribution are distinct from it; original GBA has no platform trophy list or New Game Plus. Community achievement sets are not required for the in-game mission counter. Map placement is a one-save decision; a second map or trade does not count as recovery for a single-player route.

## Progress compatibility

Preserve `/users/{uid}/guides/ffta` and the `{ checked, guideSlug, schemaVersion: 1, updatedAt }` payload. Existing local `fftaProgress.checked`, `fftaProgress.expanded`, and `fftaProgress.view` and every old mission, Blue Magic, capture, acquisition, and previous-encounter key remain valid. Read both old progress file versions and export the current v2 shape; view preferences remain local. A mission, capture, spell or item has the same check across every display. The site must run without Firebase credentials. Auth and sync must never overwrite a document of an unrecognized schema.
