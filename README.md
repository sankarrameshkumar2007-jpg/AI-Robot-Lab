# G0396 AI Robot Lab

A responsive 2D HTML5 Canvas game project built with HTML5, CSS3, and modular JavaScript.

> **Current Milestone:** Phase 4 — Animated 2D Robot Player Character System (level questions and gameplay mechanics not implemented yet).

## Project Structure

```text
.
├── index.html          # Single-screen HTML5 entry point
├── style.css           # Full-viewport responsive single-screen styling
├── game.js             # Application coordinator composing GameEngine, PhysicsWorld, and RobotPlayer
├── js/
│   ├── config.js       # Shared configuration, colors, centralized states, and 5 planned levels
│   ├── input.js        # Keyboard & pointer InputManager with logical canvas conversion
│   ├── physics.js      # Reusable Entity, Collision (AABB/Circle/Bounds), and PhysicsWorld
│   ├── engine.js       # Reusable GameEngine (rAF loop, update/render separation, state machine, 16:9 DPI scaling)
│   ├── sound.js        # Procedural Web Audio synthesizer and Sound ON/OFF manager
│   ├── background.js   # Futuristic AI lab backdrop (beams, racks, monitors, particles)
│   ├── robot.js        # Cute animated laboratory mascot ("G0396-Bot") for menus
│   ├── player.js       # Animated RobotPlayer character (idle, walk, run, interact)
│   ├── ui.js           # Reusable glowing sci-fi buttons and glass panel helpers
│   └── menu.js         # Main Menu, How To Play, 5-Sector Level Select, and Playing bay view
├── assets/             # Directory for future sprites, audio, and UI assets
└── README.md           # Project documentation
```

## Features Implemented

### Phase 1–3 (Preserved)
- **Responsive Single-Screen 16:9 Canvas** with high-DPI scaling and zero scrollbars.
- **Futuristic AI Laboratory Main Menu** with `START GAME`, `HOW TO PLAY`, `LEVEL SELECT` (all 5 sectors), and `SOUND: ON/OFF`.
- **Reusable `GameEngine`**, `InputManager`, and `PhysicsWorld` / `Collision` architecture.

### Phase 4 (Robot Character System)
- **Animated 2D Robot Player (`js/player.js`):** Extends `Entity` inside `PhysicsWorld` with procedural **idle**, **walking**, **running**, and **interaction** animations.
- **Responsive Controls:** Move smoothly with `WASD` or `Arrow` keys, hold `Shift` to run (with thruster speed-trail particles), and press `Space` or `E` to trigger the holographic interaction animation & sound effect.
- **Boundaries & Collision:** Robot stays strictly inside the laboratory chamber bounds and collides smoothly with static laboratory pillars via `PhysicsWorld`.

## Running in a Browser

Open `index.html` directly, or serve locally:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).
