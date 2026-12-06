# motion-graphics skill: working on it

This repo IS the skill (`skills/motion-graphics/`) and its plugin manifest (`plugin.json`). The goal: a strong starting point for any agent to make excellent motion graphics, music videos, VFX composites, and scroll-driven 3D websites with any audio and video models. We improve it by dogfooding: making real pieces for real (ideally open-source) projects and folding what we learn back in.

## Principles

- **Model-agnostic core, specific adapters.** Principles go in `references/{core,audio,video,web}/*.md`; anything about one model or tool (node names, API fields, prompt formats, measured behaviour) goes in `references/adapters/<tool-or-model>-<host>.md`. Never let one model's quirks leak into the core workflow.
- **Measured, not assumed.** Adapter notes record what was actually observed (settings, timings, failure modes), with the date and hardware class.
- **No legal opinions in the skill.** The skill records provenance (`assets.json`: model, checkpoint, prompt, seed) and leaves licence decisions to the user.
- **Deterministic renders.** Generation happens once into `public/`; the engine renders every frame as a pure function of time.
- **Brand-neutral.** Brand specifics live in `skills/motion-graphics/profiles/`; private/client ones in `profiles/local/` (gitignored).

## Repo layout

- `plugin.json` & `assets/logo.png`: plugin packaging and icon.
- `skills/motion-graphics/SKILL.md`: skill entrypoint (workflow + laws).
- `skills/motion-graphics/references/`: grouped into `core/`, `audio/`, `video/`, `web/`, and `adapters/` (indexed in `references/README.md`).
- `skills/motion-graphics/template/`: deterministic video engine, scripts (`render.ts`, `markup.ts`, `prep_clip.ts`, `voice.ts`, `comfy.ts`, Python audio/lyric tools), and example scenes.
- `skills/motion-graphics/web/`: scroll-driven 3D website starter, scripts (`build.ts`, `serve.ts`, `shoot.ts`), and example story.
- `skills/motion-graphics/assets/comfyui/`: API-format ComfyUI workflows referenced by adapters.
- `skills/motion-graphics/profiles/`: brand profiles (`profiles/local/` is gitignored).
- `docs/dogfood-log.md`: full history of dogfood runs, lessons learned, and open verification items.
- `tools/transcript.py`: compacts agent session transcripts for dogfood post-mortems.

## Dev loop

1. Change the skill: `SKILL.md`, `references/`, `template/`, or `web/`.
2. Test the template in a scratch piece: `cp -r skills/motion-graphics/template dogfood/<name> && cd dogfood/<name> && bun install`, then `bunx tsc --noEmit -p tsconfig.json` and `bun scripts/render.ts sheet --n 16 --cols 8`. Look at the PNGs.
3. Run the markup unit tests: `bun test ./skills/motion-graphics/template/scripts/markup/`.
4. Dogfood for real: in another project, ask for a piece; the installed skill (junction to this repo) is used. Note what the agent got wrong or had to improvise, and fix the skill, not just the piece.
5. Keep `SKILL.md` frontmatter valid YAML (no `: ` inside the plain `description` value; that silently breaks skill discovery).
6. Record meaningful dogfood lessons in [docs/dogfood-log.md](docs/dogfood-log.md).
7. Commit with conventional messages (`feat:`, `fix:`, `docs:`); no generated media in the repo.
