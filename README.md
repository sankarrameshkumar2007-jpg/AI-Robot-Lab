# G0396 AI Robot Lab

A responsive 2D HTML5 Canvas game project built with HTML5, CSS3, and modular JavaScript.

> **Current Milestone:** Phase 3 — Complete Reusable Game Engine, Input, Physics/Collision Architecture & 5-Level Support (level gameplay not implemented yet).

## Project Structure

```text
.
├── index.html          # Single-screen HTML5 entry point
├── style.css           # Full-viewport responsive single-screen styling
├── game.js             # Application coordinator composing GameEngine and scenes
├── js/
│   ├── config.js       # Shared configuration, colors, centralized states, and 5 planned levels
│   ├── input.js        # Keyboard & pointer InputManager with logical canvas conversion
│   ├── physics.js      # Reusable Entity, Collision (AABB/Circle/Bounds), and PhysicsWorld
│   ├── engine.js       # Reusable GameEngine (rAF loop, update/render separation, state machine, 16:9 DPI scaling)
│   ├── sound.js        # Procedural Web Audio synthesizer and Sound ON/OFF manager
│   ├── background.js   # Futuristic AI lab backdrop (beams, racks, monitors, particles)
│   ├── robot.js        # Cute animated laboratory robot mascot ("G0396-Bot")
│   ├── ui.js           # Reusable glowing sci-fi buttons and glass panel helpers
│   └── menu.js         # Main Menu, How To Play, 5-Sector Level Select, and Playing staging view
├── assets/             # Directory for future sprites, audio, and UI assets
└── README.md           # Project documentation
```

## Features Implemented

### Phase 1 (Preserved)
- **Responsive Single-Screen Layout:** Full-viewport (`100vw × 100dvh`) centered container with no scrollbars.
- **Logical 16:9 Canvas Coordinate Space:** Fixed `1280×720` virtual resolution fitted proportionally inside the viewport.
- **High-DPI Rendering Support:** Scales the backing canvas buffer using `window.devicePixelRatio` (capped at `2`).

### Phase 2 (Preserved)
- **Futuristic AI Laboratory Main Menu:** Glowing `"AI ROBOT LAB"` title, animated lab background, and cute hovering robot mascot.
- **Interactive Menu Navigation:** `START GAME`, `HOW TO PLAY`, `LEVEL SELECT`, and `SOUND: ON/OFF` with procedural Web Audio feedback.

### Phase 3 (Game Engine)
- **Reusable `GameEngine` (`js/engine.js`):** Centralized state registry (`registerState`, `setState`, `getState`), `requestAnimationFrame` loop, and strictly separated `update(dt)` and `render()` steps.
- **Keyboard & Pointer Input (`js/input.js`):** Tracks pressed/held/released keys, normalized WASD/Arrow movement vector, and converts browser client pointer coordinates to logical `1280×720` canvas coordinates.
- **Movement & Collision Architecture (`js/physics.js`):** `Entity` kinematics (velocity, acceleration, friction, max speed), `Collision` primitives (AABB, Circle, Circle-AABB, Point, `clampToBounds`), and `PhysicsWorld` solid resolution & trigger overlaps.
- **All 5 Planned Levels Supported (`js/config.js` & `js/menu.js`):** `SECTOR 01` (Calibration Bay), `SECTOR 02` (Laser Grid), `SECTOR 03` (Logic Core), `SECTOR 04` (Neural Conduit), and `SECTOR 05` (AI Override).

## Running in a Browser

### Option 1: Open directly
Open `index.html` in any modern web browser.

### Option 2: Local HTTP server (recommended)
From the project root:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.
