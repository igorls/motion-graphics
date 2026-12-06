<p align="center">
  <img src="assets/logo.png" alt="motion-graphics logo" width="128" />
</p>

<h1 align="center">motion-graphics</h1>

<p align="center">
  <strong>Studio-grade motion graphics, local VFX compositing, music videos, and scroll-driven 3D websites — driven in code by your coding agent.</strong>
</p>

<p align="center">
  <a href="#what-it-builds">What it builds</a> ·
  <a href="#local-video--vfx-with-h3-editor">Local Video + VFX (H3 Editor)</a> ·
  <a href="#install">Install</a> ·
  <a href="#how-it-works">Workflow</a> ·
  <a href="#repository-layout">Layout</a>
</p>

---

`motion-graphics` turns your coding agent into a small motion studio with you as the client: a short brief interview, three genuinely distinct concepts (each with a money shot and a replayable wow moment), a treatment timed to a real music map, custom-shader look development, approved style frames, deterministic WebGL + Canvas2D rendering, an interactive loopback markup page, a fresh-eyes art-director review gate, and multi-format MP4s with real adaptive motion blur.

It stays **model-agnostic** at its core — works purely in code, or with any audio, voice, and video models your agent can reach — and pairs especially well with **[H3 Editor](https://github.com/igorls/comfyui-h3-editor)** for an end-to-end **local GPU video + VFX** pipeline.

## What it builds

| Mode | What you get | Starter & guide |
|---|---|---|
| **Motion Graphics & Social Ads** | Launch videos, Reels, Stories, TikToks, kinetic typography, before/after reveals, narrated explainers, beat-synced edits — rendered deterministically with adaptive motion blur, HDR bloom/grain, and multi-format safe zones (`9:16`, `4:5`, `1:1`, `16:9`). | `skills/motion-graphics/template/` · [craft.md](skills/motion-graphics/references/core/craft.md) |
| **Music & Lyric Videos** | Whole songs built in frame-accurate parts from downbeat to downbeat, sung-word timing from a local speech model (`lyrics_align.py`), two-voice lyric typography, and an interactive spectrogram + beat review UI (`markup.ts`). | `template/scripts/parts.py` · [music-video.md](skills/motion-graphics/references/audio/music-video.md) |
| **Scroll-Driven 3D Websites** | Product and launch sites with a real-time Three.js world behind static HTML, pinned chapters driven by scroll as the playhead, copy keep-out zones, staged shader warm-up, and cross-viewport visual/perf QA (`shoot.ts`). | `skills/motion-graphics/web/` · [web.md](skills/motion-graphics/references/web/web.md) |

## Local Video + VFX with H3 Editor

Code excels at precision graphics, 3D shaders, typography, UI restaging, and beat-accurate cutting — while generative video models excel at live-action subjects, faces, cameras, and physical textures. Pairing **`motion-graphics`** with our **[H3 Editor](https://github.com/igorls/comfyui-h3-editor)** ([project site](https://igorls.github.io/comfyui-h3-editor/)) gives you a complete **local video creation and VFX studio on your own GPU**:

| Stage | Tool | What it handles |
|---|---|---|
| **1. Direct & generate footage** | **[H3 Editor](https://github.com/igorls/comfyui-h3-editor)** *(ComfyUI + `h3-editor` skill)* | Multi-shot MiniMax H3 direction on your GPU: consistent `@Cast` faces & voices (up to 8 reference stills), linked `extend_after` / `extend_before` / bridge shots, recorded-voice lip sync, fast drafts upgraded via latent-preserving `finish`, optional BiRefNet cutouts (`Sprite Draft`) and `VOSR2` 2× upscaling, plus per-shot sound. |
| **2. Composite VFX & finish** | **`motion-graphics`** *(WebGL + Canvas2D engine)* | Deterministic compositing of frozen H3 plates: 3D WebGL stage & custom shaders matched to the plate's light, kinetic type sandwiched behind and in front of keyed/cutout subjects, real UI/HUDs restaged in the shot, sound onset alignment onto the music map, adaptive motion blur, film post, and multi-format delivery. |

**Getting started with both:**
1. Install H3 Editor in ComfyUI (`comfy node install h3-editor`) and add its `skills/h3-editor` skill alongside `motion-graphics`.
2. See the worked workflow in [references/adapters/h3-editor-comfyui.md](skills/motion-graphics/references/adapters/h3-editor-comfyui.md) (or [minimax-h3-comfyui.md](skills/motion-graphics/references/adapters/minimax-h3-comfyui.md) for single green-screen inserts).

> Prefer another video, music, or voice stack? Every core reference is model-agnostic — add an adapter under `skills/motion-graphics/references/adapters/` for any local ComfyUI workflow, MCP server, or hosted API.

## How it works

1. **Inspect & brief** — Gather real product assets, UI, and recorded data; run a short client-style brief interview and confirm the brand profile (`BRIEF.md`).
2. **Three concepts** — Pitch three distinct directions (Expected, Bold, Unexpected), each with a core device, a money shot, and a replayable wow moment (`CONCEPTS.md`).
3. **Music map first** — Supply a track or compose one to the edit (`generative-music.md`), then run `analyze_audio.py` to turn it into `MUSIC-MAP.md` and `out/music-map.png` so every cut and hit lands on real bars and drops.
4. **Treatment & lookdev** — Write a shot list on the music map (`TREATMENT.md`), prototype the wow moment first, build a custom-shader material language (`lookdev.ts`), and get style-frame sign-off before animating.
5. **Generate & freeze media (optional)** — Direct scenes in [H3 Editor](https://github.com/igorls/comfyui-h3-editor), key green-screen plates with `prep_clip.ts`, or cast/render word-timed narration with `voice.ts`. Every asset is frozen into `public/` with full provenance in `assets.json`.
6. **Build, markup & review** — Build scene by scene, inspect stills/motion strips, review interactively in the browser with `markup.ts` (frame-pinned notes, audio spectrogram, and live control sliders), then pass a fresh-eyes art-director review gate (`8+` across every dimension).
7. **Render & deliver** — Export BT.709 H.264 MP4s with adaptive motion blur, baked poster frames, SRT captions, and ready-to-post copy across every target aspect ratio.

## Install

This repository ships both a standalone skill folder (`skills/motion-graphics/`) and a root plugin manifest ([plugin.json](plugin.json)).

### Antigravity (plugin)

Add this repository as a local or GitHub plugin — Antigravity reads [plugin.json](plugin.json) (icon, suggested prompts, and `skills/motion-graphics/SKILL.md`) automatically.

### Claude Code (all projects)

Link or copy `skills/motion-graphics/` into `~/.claude/skills/motion-graphics/`.

**Windows (PowerShell junction — stays synced with git pulls):**
```powershell
New-Item -ItemType Junction -Path "$env:USERPROFILE\.claude\skills\motion-graphics" -Target "<repo>\skills\motion-graphics"
```

**macOS / Linux:**
```bash
ln -s "<repo>/skills/motion-graphics" "$HOME/.claude/skills/motion-graphics"
```

### Codex (all projects)

Link or copy `skills/motion-graphics/` into `~/.agents/skills/motion-graphics/` (`agents/openai.yaml` provides the display name and default prompt):

```powershell
# Windows (PowerShell)
New-Item -ItemType Junction -Path "$env:USERPROFILE\.agents\skills\motion-graphics" -Target "<repo>\skills\motion-graphics"
```
```bash
# macOS / Linux
ln -s "<repo>/skills/motion-graphics" "$HOME/.agents/skills/motion-graphics"
```

Then invoke it with `$motion-graphics` in a prompt.

### Single project or any other agent

- **Per-project:** copy `skills/motion-graphics/` to `<project>/.claude/skills/motion-graphics/` or `<project>/.agents/skills/motion-graphics/`.
- **Other coding agents:** point the agent at [skills/motion-graphics/SKILL.md](skills/motion-graphics/SKILL.md). The workflow only needs a shell and image viewing.

Then ask for a piece:
> *"Make a 15-second vertical 9:16 launch Reel for this project."*

## Requirements

- **[Bun](https://bun.sh)** — runs the engine, scripts, and unit tests.
- **Google Chrome** — driven headless via `playwright-core` for deterministic frame capture and site QA.
- **FFmpeg** (with `libx264`) — encodes MP4s, audio mixes, and preview cuts.
- **[uv](https://docs.astral.sh/uv/)** *(optional)* — runs the Python music-map (`analyze_audio.py`), lyric-alignment (`lyrics_align.py`), and song-part (`parts.py`) tools.
- **Generative media *(optional)*** — local [ComfyUI](https://github.com/comfyanonymous/ComfyUI) + [H3 Editor](https://github.com/igorls/comfyui-h3-editor) for video/music, ElevenLabs for voice-over, or any MCP/hosted API your agent can reach.

> **Secrets stay local:** Provider keys never go in the repo or chat. Voice scripts read `ELEVENLABS_API_KEY` or `~/.config/elevenlabs/api_key` without printing it.

## Repository layout

```text
motion-graphics/
├── plugin.json                        # Plugin manifest (Antigravity / plugin loaders)
├── assets/logo.png                    # Skill & plugin icon
├── CLAUDE.md                          # Maintainer principles & dev loop
├── docs/
│   └── dogfood-log.md                 # History of real dogfood runs & lessons folded back in
├── tools/
│   └── transcript.py                  # Compacts agent session transcripts for dogfood reviews
└── skills/motion-graphics/
    ├── SKILL.md                       # Skill entrypoint: full workflow & creative laws
    ├── agents/openai.yaml             # Codex display metadata & default prompt
    ├── references/                    # Organized reference library (indexed in references/README.md)
    │   ├── README.md                  # Quick map of all reference docs
    │   ├── core/                      # craft, lookdev, engine, treatment, review, markup, formats, brand-profiles
    │   ├── audio/                     # audio, generative-music, music-video, voice
    │   ├── video/                     # generative-video (plates, keying, local VFX pairing)
    │   ├── web/                       # web (scroll-driven 3D websites)
    │   └── adapters/                  # h3-editor-comfyui, minimax-h3-comfyui, yue2-comfyui, elevenlabs
    ├── assets/comfyui/                # API-format ComfyUI workflows referenced by adapters
    ├── profiles/                      # Brand profiles (profiles/local/ is gitignored)
    ├── template/                      # Copied into each new video piece (engine, scripts, 7 example scenes)
    └── web/                           # Copied into each new scroll-driven 3D website
```

See [skills/motion-graphics/references/README.md](skills/motion-graphics/references/README.md) for a guide to every reference document.

## Dogfooding & contributing

This skill evolves by making real pieces and folding every lesson back into the craft guides, engine, and adapters. Maintainer principles and the local test loop live in [CLAUDE.md](CLAUDE.md); full dogfood history lives in [docs/dogfood-log.md](docs/dogfood-log.md). Scratch pieces belong in `dogfood/` (gitignored) — keep generated media out of the repo.

## Credits

The deterministic engine design (pure function of time, adaptive sub-frame motion blur, HDR post chain, beat-grid timeline, stills/contact-sheet review loop) is adapted from [mexicat/pdoom-video](https://github.com/mexicat/pdoom-video) (MIT). The creative laws, tone presets, and poster-frame delivery borrow from [latent-spaces/brag](https://github.com/latent-spaces/brag) (MIT). The YuE2 adapter's score format follows the YuE team's [yue2-music skill](https://github.com/multimodal-art-projection/YuE/tree/main/skills/yue2-music) (Apache 2.0). Full notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

MIT (see [LICENSE](LICENSE)). Model weights, fonts, and media you use with the skill keep their own licences.
