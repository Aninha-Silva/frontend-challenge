# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - When testing recalculation after a trigger event, assert a value that differs from the pre-event state; asserting the same value already on screen cannot distinguish a correct re-fetch from a no-op.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `compra` · harmful: 0
- features: cupom-no-carrinho
- evidence: C19/C20 — tests/carrinho-cupom.spec.ts (compra)
- last seen: 2026-11-28T20:56:56Z

### L-002 - When a spec AC requires the system to react to a domain event (e.g. cart change), implement the event listener and invalidation in the component, not just the data-fetching hook.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `compra` · harmful: 0
- features: cupom-no-carrinho
- evidence: F3 — src/compra/carrinho/CarrinhoPage.tsx:7 (compra)
- last seen: 2026-11-28T20:57:08Z

### L-003 - When a spec AC mentions 'send X and Y' but a design decision resolves Y server-side, explicitly close the gap in verification.md citing the design decision — no code change needed, but silence leaves a false impression of non-compliance.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `compra` · harmful: 0
- features: cupom-no-carrinho
- evidence: F4 — src/compra/api/cotacao.ts:6 / design.md Architecture Overview (compra)
- last seen: 2026-11-28T20:57:32Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
