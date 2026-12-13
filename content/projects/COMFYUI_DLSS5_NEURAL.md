# ComfyUI-DLSS5-Neural

Repository:
https://github.com/nilupulpathum/comfyui-dlss5-neural (public, MIT)

Status: Draft — facts owner-supplied 2026-12-13. Live-render
evidence is owner-reported (requires the proprietary runtime
and a DLSS-capable GPU pipeline; not independently re-run).

## What it is

DLSS 5 Neural Rendering nodes for ComfyUI. Nilupul
reverse-engineered a closed-runtime DLSS 5 Neural Rendering
pipeline (D3D12 worker + ReShade carrier + NGX feature-18
path) from a standalone Gradio app and rebuilt it as a pair of
frames-only ComfyUI custom nodes: DLSS5 Neural Image and
DLSS5 Neural Video.

## What was built (owner-supplied 2026-12-13)

- Ported the native worker IPC protocol (setup handshake,
  per-frame RGBA8 + float16 motion streaming, output
  verification) into a ComfyUI-native `dlss5_core` package
  with `DLSS5_RUNTIME_DIR` override support.
- Image node: zero-motion + history-reset stills path with
  alpha re-attachment and same-size session batching.
- Video node: OpenCV DIS optical-flow motion guides with
  scene-change resets, ordered frame sessions.
- Fail-fast single-GPU lock, ComfyUI cancel support, signed
  feature-18 evidence verification on every run.
- Frames-only v1 design — VHS Video Combine owns all
  encoding/muxing; no FFmpeg in the hot path.

## Evidence (owner-reported 2026-12-13)

Verified live on an RTX 4060 Laptop: 128px DLAA renders
return correct dims with feature-18 evidence confirmed for
both image and video paths.

## Stack

Python · PyTorch · ComfyUI · NumPy · OpenCV ·
D3D12/NGX interop · Git

## Licensing note

Proprietary runtime binaries (NVIDIA/ReShade/RenoDX) are
user-supplied and never redistributed; upstream core
credited under MIT.

## Still to confirm before publication

- Screenshots / demo captures (image + video paths).
- Any wording about the original Gradio app's provenance
  the owner wants included or omitted.
