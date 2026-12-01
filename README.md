# G0396 AI Robot Lab

A responsive 2D HTML5 Canvas game project built with HTML5, CSS3, and modular JavaScript.

> **Current Milestone:** Phase 2 — Futuristic AI Laboratory Main Menu & State Navigation.

## Project Structure

```text
.
├── index.html          # Single-screen HTML5 entry point
├── style.css           # Full-viewport responsive single-screen styling
├── game.js             # Core CanvasRenderer, DPI scaling, input routing, and state machine
├── js/
│   ├── config.js       # Shared configuration, colors, game states, and level metadata
│   ├── sound.js        # Procedural Web Audio synthesizer and Sound ON/OFF manager
│   ├── background.js   # Futuristic AI lab backdrop (beams, racks, monitors, particles)
│   ├── robot.js        # Cute animated laboratory robot mascot ("G0396-Bot")
│   ├── ui.js           # Reusable glowing sci-fi buttons and glass panel helpers
│   └── menu.js         # Main Menu, How To Play, Level Select, and Playing preview states
├── assets/             # Directory for future sprites, audio, and UI assets
└── README.md           # Project documentation
```

## Features Implemented

### Phase 1 (Preserved)
- **Responsive Single-Screen Layout:** Full-viewport (`100vw × 100dvh`) centered container with no scrollbars.
- **Logical 16:9 Canvas Coordinate Space:** Fixed `1280×720` virtual resolution fitted proportionally inside the viewport.
- **High-DPI Rendering Support:** Scales the backing canvas buffer using `window.devicePixelRatio` (capped at `2`) for sharp lines and typography.
- **`requestAnimationFrame` Render Loop:** Frame-rate-independent delta-time loop (`update(dt)` and `render()`).

### Phase 2 (Main Menu)
- **Futuristic AI Laboratory Main Menu:** Features glowing `"AI ROBOT LAB"` typography, overhead light beams, animated server racks, live waveform diagnostic monitors, scanner sweep, and floating particles.
- **Cute Animated Robot Character:** Hovering robot mascot with blinking eyes, subtle pointer tracking, waving arm, pulsing antenna orb, and holographic platform.
- **Functional Buttons & Connected Game States:**
  - **START GAME** → Launches the `PLAYING` state for the selected sector.
  - **HOW TO PLAY** → Opens the `HOW_TO_PLAY` briefing & controls screen.
  - **LEVEL SELECT** → Opens `LEVEL_SELECT` to pick between Sectors 01–04 and launch.
  - **SOUND: ON / OFF** → Toggles synthesized Web Audio UI sound effects in real time.
- **Keyboard & Pointer Support:** Works with mouse/touch as well as `Arrow` keys, `Enter`/`Space`, `M` (mute), and `Esc` (return to menu).

## Running in a Browser

### Option 1: Open directly
Open `index.html` in any modern web browser.

### Option 2: Local HTTP server (recommended)
From the project root:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.
