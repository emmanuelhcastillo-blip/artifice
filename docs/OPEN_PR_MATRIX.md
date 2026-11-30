# Matriz de PR abiertos · 30 de noviembre de 2026

Snapshot UTC: `2026-11-30T12:26:52.723Z`. La divergencia se calculó contra el SHA **actual** de la rama base, no solo contra el SHA devuelto en el PR.

## emmanuelhcastillo-blip/artifice

| PR | Head | Base viva | Δ commits | Suites observadas | Riesgo | Acción |
| --- | --- | --- | ---: | --- | --- | --- |
| [#1](https://github.com/emmanuelhcastillo-blip/artifice/pull/1) | `integration/halito-nexus` · `8556aff` | `integration/prism-engine` · `8f5d64c` | +2/-0 | Native port regression: success | **medium** · draft | `review_when_product_gate_is_ready` |
| [#2](https://github.com/emmanuelhcastillo-blip/artifice/pull/2) | `triad-infinity/palimpsesto-stability` · `d173e20` | `demo/palimpsesto-vidrio` · `45b6cee` | +1/-1 | Palimpsesto Android: success | **high** · draft, not_mergeable, base_ref_moved_since_pr_snapshot, head_behind_live_base | `reproduce_conflict_on_temporary_branch_before_any_integration` |
| [#3](https://github.com/emmanuelhcastillo-blip/artifice/pull/3) | `triad-infinity/program` · `ac0928e` | `main` · `822e01d` | +6/-0 | ninguna para este SHA | **medium** · draft, no_ci_observed_for_head | `run_documented_local_suite_before_merge` |
| [#4](https://github.com/emmanuelhcastillo-blip/artifice/pull/4) | `triad-infinity/palimpsesto-android-profile` · `fe46409` | `triad-infinity/palimpsesto-stability` · `d173e20` | +1/-0 | Palimpsesto Android: success | **medium** · draft, stacked_on_open_pr | `integrate_parent_before_child` |
| [#5](https://github.com/emmanuelhcastillo-blip/artifice/pull/5) | `triad-infinity/palimpsesto-profile-presets` · `cdac30e` | `triad-infinity/palimpsesto-android-profile` · `fe46409` | +1/-0 | Palimpsesto Android: failure | **high** · draft, stacked_on_open_pr, latest_ci_failure | `inspect_latest_run_and_reproduce_locally` |
| [#6](https://github.com/emmanuelhcastillo-blip/artifice/pull/6) | `triad-infinity/palimpsesto-checkpoint-integrity` · `59c8a51` | `triad-infinity/palimpsesto-profile-presets` · `cdac30e` | +2/-0 | ninguna para este SHA | **medium** · draft, stacked_on_open_pr, no_ci_observed_for_head | `run_documented_local_suite_before_merge` |
| [#7](https://github.com/emmanuelhcastillo-blip/artifice/pull/7) | `triad-infinity/palimpsesto-asset-provenance` · `efcf868` | `triad-infinity/palimpsesto-checkpoint-integrity` · `59c8a51` | +1/-0 | ninguna para este SHA | **medium** · draft, stacked_on_open_pr, no_ci_observed_for_head | `run_documented_local_suite_before_merge` |

## emmanuelhcastillo-blip/forja-prism-engine

| PR | Head | Base viva | Δ commits | Suites observadas | Riesgo | Acción |
| --- | --- | --- | ---: | --- | --- | --- |
| [#4](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/4) | `prism/compute-integration` · `34731f7` | `main` · `e625924` | +6/-0 | PRISM Android debug APK: success; PRISM compute verification: success; PRISM real mesh optimization: success; PRISM GDExtension integration: success; PRISM portable native tests: success; PRISM visual evidence: success; PRISM source validation: success | **low** · sin señal | `review_when_product_gate_is_ready` |
| [#5](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/5) | `prism/device-crowd-lab` · `0cd0471` | `prism/compute-integration` · `34731f7` | +12/-0 | PRISM humanoid morph reproducibility: success; PRISM real-character crowd A-B: success; PRISM authored locomotion: success; PRISM portable native tests: success; PRISM extended anatomy: success; PRISM source validation: success | **medium** · stacked_on_open_pr | `integrate_parent_before_child` |
| [#6](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/6) | `prism/studio-01` · `38fce08` | `prism/device-crowd-lab` · `0cd0471` | +8/-0 | PRISM portable native tests: success; PRISM Studio 0.1 native showcase: cancelled; PRISM source validation: success | **medium** · stacked_on_open_pr | `integrate_parent_before_child` |
| [#7](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/7) | `prism/native-secondary` · `d00c977` | `prism/device-crowd-lab` · `0cd0471` | +3/-0 | ninguna para este SHA | **medium** · stacked_on_open_pr, no_ci_observed_for_head | `run_documented_local_suite_before_merge` |
| [#8](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/8) | `prism/infinity-program` · `3b4ca00` | `prism/native-secondary` · `d00c977` | +1/-2 | PRISM Infinity policy: success; PRISM portable native tests: success; PRISM source validation: success | **high** · stacked_on_open_pr, base_ref_moved_since_pr_snapshot, head_behind_live_base | `retest_against_live_base_without_force_push` |
| [#9](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/9) | `prism/secondary-session` · `f4dfee2` | `prism/infinity-program` · `3b4ca00` | +2/-0 | PRISM portable native tests: success; PRISM persistent XPBD session: success; PRISM source validation: success | **medium** · stacked_on_open_pr | `integrate_parent_before_child` |
| [#10](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/10) | `prism/nexus-presentation` · `79ac77f` | `prism/secondary-session` · `f4dfee2` | +1/-1 | PRISM portable native tests: success; PRISM source validation: success | **high** · draft, stacked_on_open_pr, base_ref_moved_since_pr_snapshot, head_behind_live_base | `retest_against_live_base_without_force_push` |
| [#11](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/11) | `triad-infinity/prism-gesture-lifecycle` · `f181d3a` | `prism/nexus-presentation` · `79ac77f` | +1/-0 | PRISM portable native tests: failure; PRISM source validation: failure | **high** · draft, stacked_on_open_pr, latest_ci_failure | `inspect_latest_run_and_reproduce_locally` |
| [#12](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/12) | `triad-infinity/prism-nexus-cue-validation` · `5a4a517` | `triad-infinity/prism-gesture-lifecycle` · `f181d3a` | +1/-0 | PRISM portable native tests: failure; PRISM source validation: failure | **high** · draft, stacked_on_open_pr, latest_ci_failure | `inspect_latest_run_and_reproduce_locally` |

## emmanuelhcastillo-blip/mythos-narrative-engine

| PR | Head | Base viva | Δ commits | Suites observadas | Riesgo | Acción |
| --- | --- | --- | ---: | --- | --- | --- |
| [#1](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/1) | `nexus/baseline-test-recovery` · `72140c6` | `main` · `04aab20` | +1/-3 | Godot Nexus parity: success; Narrative core tests: success | **high** · draft, not_mergeable, base_ref_moved_since_pr_snapshot, head_behind_live_base | `reproduce_conflict_on_temporary_branch_before_any_integration` |
| [#2](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/2) | `nexus/portable-replay` · `cc7ee41` | `nexus/baseline-test-recovery` · `72140c6` | +1/-0 | Godot Nexus parity: success; Narrative core tests: success | **medium** · draft, stacked_on_open_pr | `integrate_parent_before_child` |
| [#3](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/3) | `triad-infinity/mythos-memory-lookup` · `d4a3bc2` | `nexus/portable-replay` · `cc7ee41` | +1/-0 | Godot Nexus parity: success; Narrative core tests: success | **medium** · draft, stacked_on_open_pr | `integrate_parent_before_child` |
| [#4](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/4) | `triad-infinity/mythos-corpus-integrity` · `1d3367e` | `triad-infinity/mythos-memory-lookup` · `d4a3bc2` | +1/-0 | Godot Nexus parity: success; Narrative core tests: success | **medium** · draft, stacked_on_open_pr | `integrate_parent_before_child` |
| [#5](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/5) | `triad-infinity/mythos-nexus-sparse-arrays` · `c1d0ab5` | `main` · `04aab20` | +1/-2 | Godot Nexus parity: failure; Narrative core tests: failure | **high** · draft, not_mergeable, latest_ci_failure, base_ref_moved_since_pr_snapshot, head_behind_live_base | `reproduce_conflict_on_temporary_branch_before_any_integration` |

## Resumen

- PR abiertos: 21
- Apilados sobre otro PR: 15
- No combinables según GitHub: 3
- Con fallo en el último run observado: 4
- Sin CI observado para el SHA: 4
- Bases que avanzaron respecto al snapshot del PR: 5
- Heads detrás de la base viva: 5

Esta matriz no autoriza merge, rebase ni force-push. Los fallos de Actions observados son señales del run, no una afirmación de defecto del código sin reproducir los logs.

