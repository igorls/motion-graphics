# Adapter: H3 Editor (local video + VFX with MiniMax H3, in ComfyUI)

A worked example of [generative-video.md](../video/generative-video.md), and the **recommended companion** when a piece needs **local GPU video + VFX**: several shots with the same cast and place, linked extensions and bridges, voice-synced plates, cutouts, and per-shot sound — all directed in drafts, finished at full resolution, and composited inside this engine's deterministic WebGL + Canvas2D VFX pipeline. For a single standalone clip or quick green-screen insert, a raw workflow is simpler: [minimax-h3-comfyui.md](minimax-h3-comfyui.md).

## What's there

- [H3 Editor](https://github.com/igorls/comfyui-h3-editor) (GPL-3.0; [project site](https://igorls.github.io/comfyui-h3-editor/)) is a ComfyUI custom node pack: a timeline video editor served by ComfyUI at `/h3take/editor`, with every action exposed over HTTP. It needs ComfyUI 0.43 or newer (tested on 0.44) and no other node pack; install via `comfy node install h3-editor` or ComfyUI-Manager.
- It ships its own companion agent skill, `skills/h3-editor`, with `scripts/h3.py` (plain Python client). **Install and follow that skill for directing inside the editor** (shot fields, `@Cast` faces & voices, takes, linked extensions/bridges, recorded-track sync, Sprite Draft cutouts, upscaling, costs). This adapter covers what a `motion-graphics` VFX composite adds on top.
- **Why pair them for local video + VFX:**
  - **H3 Editor owns the generative footage:** one project style across shots, `@Name` cast consistency (up to 8 reference pictures + voice), linked `extend_after` / `extend_before` / bridge shots that flow without visible cuts, recorded-voice lip sync (`track`), fast drafts upgraded via latent-preserving `"quality": "finish"`, optional BiRefNet + `H3DefringeMatte` cutouts (`Sprite Draft`), optional `VOSR2` 2× upscaling, per-shot sound, and full seed/model provenance.
  - **`motion-graphics` owns the VFX & finishing:** deterministic frame-pure compositing, 3D WebGL stage and custom shaders, kinetic typography sandwiched in front of and behind keyed/cutout plates, HUDs and real UI restaged into the shot's lighting, beat-synced cutting on the music map, adaptive motion blur, film post, and multi-format delivery (`9:16`, `4:5`, `1:1`, `16:9`).

## The loop

```bash
H3="python <h3-editor-skill>/scripts/h3.py"
$H3 check                                  # confirms the editor answers and lists projects
$H3 create "My scene"
$H3 ops My_scene shots.json                # style, cast, clips, drafts: one atomic batch
$H3 wait My_scene
$H3 look My_scene --out gen/scene          # 12-frame sheet per clip + each take's /view URL
$H3 look My_scene <clip> --out gen/scene --detail --first 84 --last 123   # frames around an event
```

```json
[
  {"op": "set_project", "fields": {"format": "16:9", "language": "English",
    "sizes": {"draft": "medium"},
    "style": "Live-action, 35mm film look. A dark kitchen lit only by warm heat lamps. Shallow depth of field, fine grain."}},
  {"op": "add_cast", "as": "chef", "fields": {"name": "Chef", "description": "a woman in her forties, dark hair in a low bun, black chef's jacket",
    "file": "<from h3.py asset>", "subfolder": "<from h3.py asset>"}},
  {"op": "add_clip", "as": "wide", "fields": {"name": "Wide", "seconds": 3, "cast": ["$chef"],
    "action": "@Chef wipes the rim of a white plate at the pass. Behind her, a flame flares up and dies. ...",
    "camera": "Wide shot at eye level, slow push in",
    "sound": "The whoosh of a gas flame, a pan hissing, the low hum of extractor fans. No music, no voices."}},
  {"op": "render", "clip": "$wide"}
]
```

After reviewing the draft sheets, upgrade the keepers in a second batch:

- **Preferred (H3 Editor 0.8.0+):** `{"op": "render", "clip": "<clip id>", "quality": "finish"}` enlarges and redraws the active Medium draft's saved latents at Full size — keeping the draft's exact framing, motion, faces, and sound at a fraction of the GPU time.
- **Fallback (new take from scratch):** `{"op": "render", "clip": "<clip id>", "quality": "final"}` renders a fresh full-size take (does not repeat the draft frame for frame, and generates new sound — look and measure again).

## Directing it for a VFX piece

- **One scene, one place, one light.** The project's `style` goes into every shot: keep it to look and light, and name props in each shot's own text. A style that mentions a prop puts that prop in every shot.
- **Sound per shot, and one room tone.** Name the same ambience in every shot so cuts hold together, and end with `"No music, no voices."` when the piece has its own track (otherwise the model scores the shot).
- **Cast stills & multi-view plates.** Upload a cast still (or multiple views — front, three-quarter, profile — via `pictures`) with `h3.py asset` so faces and wardrobe hold across angles.
- **Use extensions and bridges for continuous motion.** When action must flow across a longer beat or transition into/out of a real product frame, use linked `extend_after`, `extend_before`, or bridge clips rather than hoping two independent renders match.
- **Sync a presenter or singer to an approved track.** Upload the approved voice-over or vocal stem via `asset` and attach it with the clip's `track` field (`from`, plus `dialogue` and `language`). For a single continuous moment (like a chorus), prefer one shot up to ~20 s over a chain of extensions so skin, room, and lips don't drift; H3 Editor replaces the take's audio with the exact sample-aligned slice.
- **Cutouts and upscales before compositing.** For isolated foreground elements or character inserts, either shoot on a clean chroma backdrop and key with `prep_clip.ts --key auto`, or use H3 Editor's `Sprite Draft` (BiRefNet + `H3DefringeMatte` lossless RGBA frames) for hard/clean alpha cutouts. When a plate needs extra sharpness before full-frame 1080p/4K compositing, run H3 Editor's optional `VOSR2` 2× upscale (preserves sound as a new take).
- **If the sentence will be on screen**, make the first sentence of the shot's text the copy, then let the rest carry visual detail. Remember H3 cannot reproduce exact logos, long text, or real UIs — import real recordings/screens or composite them cleanly in `motion-graphics`.
- **Don't re-roll for minor framing.** Asked for an extreme close-up and got head and shoulders: push in inside the `motion-graphics` engine (up to ~1.25×) instead of burning GPU on more seeds.
- **Ask before the GPU, with numbers:** how many clips, draft vs `finish`/`final`, roughly how long. Run `check` first if the server is shared; if a render dies, check and re-queue instead of assuming it finished.
- Never delete a project, a clip with takes, or an output file unless the user asks.

## Into the `motion-graphics` engine

- Download each kept take from the `/view` URL printed by `look` into `gen/<scene>/final/video/`. Set `project.fps = 24` so the shots play frame for frame without judder.
- **Choose the window by the action**, not from frame 0: read the event's frame numbers off the detail sheet and prep only that window: `bun scripts/prep_clip.ts <take>.mp4 --name wide --from 0.58 --to 2.82`. Full-size takes are `1920×1088` (~8 MB per decoded RGBA frame), so two seconds is already ~450 MB in memory.
- Full-size H3 takes are 8 px taller than 1080: draw them cover-fit (`Clip.drawFit()` or cover projection).
- Keep all shot windows in **one small JSON** (`src/shots.json`: each shot's in-frame and the bar/beat it is revealed on), read by scenes, the audio mix script, and any on-screen timeline graphics so picture and sound never drift apart when a window moves.
- **VFX integration:** match your WebGL stage lighting, film grain, bloom, and colour grade to the plate's palette and contrast; sandwich kinetic typography or 3D geometry between background plates and keyed/cutout foreground inserts; key off luminance or colour masks ([engine.md](../core/engine.md#techniques)) for screen replacements and reactive glow without manual tracking.
- When a piece shows an edit timeline on screen, draw it from the real takes: filmstrips tiled from frames and waveforms from peak envelopes of each take's sound.

## The shots' own sound

- **You cannot hear.** Extract each take's audio (`ffmpeg -i take.mp4 -vn -ar 48000 take.wav`), measure it (`-af ebur128=peak=true`), and inspect its log-frequency spectrogram (`showspectrumpic`): roars, clicks, tonal bells, voice formants, or unwanted music all show up. Send the takes to the user to hear before building on them.
- Takes differ by 10 dB or more: give each its own gain and high-pass rumble (80 Hz; higher under a tonal event such as a bell).
- **Landing a sound on the music:** find its onset (first moment its band passes a threshold), then choose the shot's window so `onset - inPoint` equals the time from the shot's reveal to the target beat. Avoid speed changes wherever sound must stay in sync.
- The render script mixes music and voice only. **Mix the shots' sound onto the music track first:** a small script that places each window at its bar time with its gain and short fades, sums, and limits once. Point `project.music` at the mix and keep `audio.json` as the map of the music alone.
- **One fixed gain for level.** Don't run ffmpeg's one-pass `loudnorm` on a mix or preview: it boosts quiet passages, making an intro as loud as the drop.
- A take that ends too soon after a ringing sound can take a reverb tail on that sound only (convolve with decaying noise). Record it in provenance.

## Provenance

`GET /h3take/api/project/<Project>` returns the project with every take's seed, models, size, and source text. Save it beside the takes and build `assets.json` from it: clip and take ids, seed, quality (`draft` / `finish` / `final` / `upscale`), style and shot texts, active window, and the `prep_clip.ts` command.

## Measured behaviour (RTX PRO 6000, 2026-11, HyperFlow H3 Flash profile)

- Draft (`640×352`, 4 steps): 10 to 15 s per clip. Cold final (`1344×768`, 6 steps, redrawn at `1920×1088`): ~50 s of GPU per second of footage. Latent-preserving `"quality": "finish"` from a Medium draft runs only the final refinement steps and is several times faster.
- Lengths snap to `17k+5` frames at 24 fps: 2 s → 56 frames, 3 s → 73, 4 s → 90, 4.5 s → 107, 5 s → 124, 6 s → 141, 7 s → 175, 8 s → 192.
- Asked for an extreme close-up, got head and shoulders. Asked for a tap bell, got a bell with a handle. A 3 s shot whose action needed a beat more worked at 4 s. A bell rang 0.7 s before its 5 s take ended.
- A cast member stayed recognisably the same across wide, close, and medium shots; a small prop (a plated dish) did not stay identical from shot to shot.
