# AETHER × Rootex — Plasmodium Bubble Console

## Integration target
This module is integrated into the existing Vite + React 18 application. It is mounted from `src/App.jsx` and does not introduce Next.js, TypeScript, a router, or new dependencies.

## What is implemented
- Animated canvas bubble field with five visual modes: Idle, Flow, Shield, Clean, Adapt.
- Automatic/manual mode arbitration.
- Five editable synthetic signals: solar input, dust load, radiation risk, system health, motion intent.
- SMTQ-style rule agents that produce a bounded task queue.
- Mnēsis-style current-state digest and bounded transition log.
- JSON snapshot export.
- Pause, resume and reset controls.

## Mode arbitration
Priority order:
1. Radiation risk >= 0.72 → Shield
2. Dust load >= 0.58 → Clean
3. System health <= 0.48 → Adapt
4. Solar input <= 0.18 → Idle
5. Motion intent >= 0.55 → Flow
6. Otherwise → Idle

## Data and safety boundaries
All signals are synthetic, user-adjustable simulation inputs. “Radiation risk” is not a radiation measurement; “Shield” is a visualization mode, not a protective material or system. “Solar input” does not measure a real panel or battery. The yeast-chip/bio-inspired concept is not connected to biological hardware. “Qubits” refers to small rule-based software agents, not quantum bits or quantum hardware.

## Next integration steps
1. Connect real, permissioned sensor adapters only after their data contracts and safety requirements are defined.
2. Replace in-memory event history with the project's chosen persistence layer.
3. Add schema-validated event ingestion and replay for retrospective diagnostics.
4. Add automated tests for arbitration thresholds and task de-duplication.
5. Run `npm run build` in the repository environment before merging.
