# DesignOS Photo Studio Audit Matrix

Updated: 2026-05-27

## Scope

This matrix tracks implemented behavior in the current `/photo-studio` stack and marks each feature as:

- PASS: implemented and wired
- PARTIAL: implemented but incomplete
- FAIL: not implemented or broken

## Core Workspace

- PASS: `/photo-studio` launcher and `/photo-studio/[id]` editor routing
- PASS: cloud project load/save wiring (Supabase sync hooks)
- PASS: dark/gold themed editor shell
- PARTIAL: single-document editor flow
- FAIL: multi-document tabs, floating docs, tile/cascade arrangements

## Canvas + Navigation

- PASS: zoom with Ctrl + wheel
- PASS: pan via hand tool and middle mouse drag
- PASS: checker-like workspace backdrop with artboard
- PARTIAL: overscroll behavior
- FAIL: rotation view tool behavior parity and reset shortcuts

## Tools

- PASS: brush, eraser, clone stamp, dodge/burn/smudge family
- PASS: marquee, lasso, magic wand selection core
- PASS: pen path draw/stroke/fill/selection conversion
- PARTIAL: tool options per active tool
- FAIL: full Photoshop-complete toolbar groups and flyouts
- FAIL: many keyboard shortcuts outside current subset

## Layers + Adjustments

- PASS: layer create/delete/reorder/visibility/lock/opacity/blend mode
- PASS: adjustment layers with broad control set (curves/levels/hue-sat/etc.)
- PARTIAL: history labels for operation tracking
- FAIL: full layer style system, smart objects, masks parity, channels/paths panels

## History + Export

- PASS: history panel UI and undo/redo controls
- PASS: stateful history snapshots restored into canvas state
- PASS: PNG/JPEG export through canvas engine export method
- PARTIAL: deep branching/non-linear history options

## AI Features

- PASS: local background removal, denoise, LUT preset looks
- PASS: photo-studio replicate API route exists
- PASS: inpaint/upscale route model identifiers updated
- PARTIAL: cloud AI depends on valid `REPLICATE_API_TOKEN` and model availability
- FAIL: full AI Studio catalog from master spec

## Automated Verification

- PASS: selection engine regression tests added:
  - rectangular marquee area math
  - lasso region fill
  - contiguous/non-contiguous magic wand behavior
- PARTIAL: no full UI Playwright flow yet for photo import/edit/export

## Current Top Risks

1. App-wide build/type health outside Photo Studio can block release checks.
2. Feature surface is a focused subset, not full spec parity.
3. End-to-end UI automation for photo editing path still needs to be expanded.
