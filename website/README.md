# website

Static site built with Vite and TypeScript.

- `npm ci`, then `npm run build` (runs `build/project_data.py`, then writes `dist/`).
- `npm run check`: `build/check_projection.py` compares every claim and every problem case on the page with `claims.json` and the saved outputs.
- `npm run preview`: serves `dist/` on 127.0.0.1.
- `SITE_BASE`: the path the host serves the site under (default `./`). Set it before building for deployment.
- `tools/check_export.py <export.json>`: checks an exported problem record against `dist/data.json`.

Design notes are in `UI-SPEC.md` and `UNSLOP_REVIEW.md`.
