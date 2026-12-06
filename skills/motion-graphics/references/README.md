# References index

Read `core/craft.md` and `core/lookdev.md` before starting any piece. Read the rest when their step comes up.

## Core workflow & engine (`core/`)

- [craft.md](core/craft.md) — The bar, shot vocabulary, composition, motion, typography, colour, transitions, recorded data as motion, lyric typography, wow engineering, and 5/10 anti-patterns.
- [lookdev.md](core/lookdev.md) — Material language, custom shaders, lighting, restaging UI, and graphic-over-realistic rules.
- [engine.md](core/engine.md) — Deterministic WebGL + Canvas2D engine API (`Layer2D`, `Stage3D`, `looks`, `swarm`, `clip`, `lyrics`, `voice`, `post`, `controls`, render speed, techniques, gotchas).
- [treatment.md](core/treatment.md) — Treatment and shot-list template on the music map.
- [review.md](core/review.md) — Fresh-eyes art-director review rubric, ship gate, and website review dimensions.
- [markup.md](core/markup.md) — Local loopback review page for frame-pinned notes, audio/lyric spectrogram strip, and live block-control sliders.
- [formats.md](core/formats.md) — Platform aspect ratios, safe zones, encoding, and poster delivery specs.
- [brand-profiles.md](core/brand-profiles.md) — How to extract, structure, and confirm a brand profile.

## Audio, music, lyrics & voice (`audio/`)

- [audio.md](audio/audio.md) — Beat grid, music map (`analyze_audio.py`), loudness, and mixing.
- [generative-music.md](audio/generative-music.md) — Composing an original motif and generating music to an edit's bar map.
- [music-video.md](audio/music-video.md) — Building a whole song in parts, frame-accurate seams, clip slots, and sung-word lyric alignment (`lyrics_align.py`, `parts.py`).
- [voice.md](audio/voice.md) — Casting, directing, timing, captioning, and duck-mixing voice-over narration.

## Video plates & VFX inserts (`video/`)

- [generative-video.md](video/generative-video.md) — Using generated video as plates, keyed VFX inserts, transitions, and directed multi-shot scenes (`prep_clip.ts`, matte/key QA, provenance).

## Scroll-driven 3D websites (`web/`)

- [web.md](web/web.md) — Designing, building, and reviewing scroll-driven websites with a real-time three.js world behind static HTML.

## Model & tool adapters (`adapters/`)

- [h3-editor-comfyui.md](adapters/h3-editor-comfyui.md) — **Recommended for local video + VFX:** directing multi-shot MiniMax H3 scenes with consistent cast, bridges/extensions, sound, draft-to-finish latents, cutouts, and upscaling in [H3 Editor](https://github.com/igorls/comfyui-h3-editor) inside ComfyUI.
- [minimax-h3-comfyui.md](adapters/minimax-h3-comfyui.md) — Single clips and green-screen inserts via raw MiniMax H3 / FastH3 ComfyUI workflows.
- [yue2-comfyui.md](adapters/yue2-comfyui.md) — Score-conditioned music generation with YuE2 in ComfyUI.
- [elevenlabs.md](adapters/elevenlabs.md) — Voice casting, design, and word-timed speech rendering via ElevenLabs.
