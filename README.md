# Press Playbook

Static, tap-and-go DTF heat-press system. Pick a fabric, read the full spec, dial the press, run the timer. No build step, no accounts, no network calls.

## Run

Open `index.html` in a browser. For local serving:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Pages

- `index.html` — Picker. Large active spec card above a draggable fabric deck.
- `studio.html` — Studio. Temperature, dwell, pre-press, peel and finish controls with a live run sheet and phase timer.
- `chart.html` — Specs. All 15 fabric profiles with filter and sort.
- `peel.html` — Peel. Hot, warm and cold windows.
- `rules.html` — Rules. Manufacturer-first rule, 60-second rule and common mistakes.
- `faq.html` — FAQ. Nine answers, expandable on demand.

Every page has a sticky bottom action dock so the main buttons stay reachable without scrolling.

## Files

- `*.html` — Page structure and shared icon sprite.
- `styles.css` — Design system, dark/light themes, responsive layout, drag-deck styling, action dock, print styles.
- `app.js` — Fabric data, rendering, calculator, timer engine, drag deck, navigation and local preferences.

## Features

- 15 fabric profiles: cotton, blends, synthetics and specialty blanks.
- Draggable sliding card deck with smooth snap and dimmed off-center cards.
- Live calculator: °F/°C toggle, temperature presets, time stepper, pressure, peel and finish press.
- Phase timer: pre-press → press → peel wait → finish press, with auto-advance, beep and phase jump.
- Powder-cure preset: 300–325°F, 60–90 sec, face-up, no contact pressure.
- Safety status banner flags out-of-range temperature, peel mismatch and skipped finish press.
- Local-only preferences via `localStorage`: theme, unit, last fabric and peel.

## Notes

Manufacturer specification always wins. These profiles are a starting point when no supplier spec is available — verify platen temperature and test on a hidden seam before a production run.

No dependencies. Plain HTML, CSS and JavaScript.
