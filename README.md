# Motion Forge

Motion Forge is a lightweight local text-to-video studio built as a browser-first prototype inspired by the multi-stage workflow of Tencent's HunyuanVideo project.

## What it does

- accepts a free-form prompt
- enriches the prompt into a multi-scene motion plan
- synthesizes layered procedural visuals instead of a single static image
- animates depth, particles, and camera motion in real time
- exports the result as a local `.webm` video using `MediaRecorder`

## Why this is different from a static image generator

The app uses a staged pipeline:

1. **Prompt planner** — extracts semantic tokens and builds an opening / middle / ending storyboard.
2. **Scene synthesizer** — creates layered geometry, parallax depth, and particle systems.
3. **Motion renderer** — keeps everything temporally alive with camera drift, pulse, zoom, and scene transitions.
4. **Exporter** — captures the animated canvas to a local video file.

## Run locally

Because this project uses ES modules, serve it from a local web server instead of opening the HTML file directly.

```bash
python3 -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173
```

## Notes

- Everything runs locally in the browser.
- No external AI model download is required.
- The implementation is **inspired by** modern text-to-video pipelines, but it is a custom procedural animation system rather than a direct copy of HunyuanVideo's PyTorch inference stack.
