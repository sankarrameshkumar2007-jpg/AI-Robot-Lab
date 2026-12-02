## Future Improvements

- Add more AI questions.
- Add new laboratory levels.
- Improve robot animations.
- Add more interactive features.
## Project Structure

- index.html – Main game page
- game.js – Game controller
- js/ – Game modules
- styles/ – Game styling
- assets/ – Game resources
## Installation

1. Clone the GitHub repository.
2. Open the project folder.
3. Open index.html in a browser.
## Technologies Used

- HTML5
- CSS3
- JavaScript
- Canvas API
- Git and GitHub
## Game Controls

- W / A / S / D: Move robot
- Arrow Keys: Move robot
- Shift: Run
- E / Space: Interact with AI terminals
- Escape: Pause and resume
## Project Overview

AI Robot Lab is a 2D educational game built using HTML, CSS, and JavaScript.

Players control a robot and answer AI-related questions through interactive terminals.
# G0396 AI Robot Lab

A responsive 2D HTML5 Canvas game project built with HTML5, CSS3, and modular JavaScript.

> **Current Milestone:** Phase 5 — AI Question Database & QuestionManager System (level gameplay not implemented yet).

## Project Structure

```text
.
├── index.html              # Single-screen HTML5 entry point
├── style.css               # Full-viewport responsive single-screen styling
├── game.js                 # Application coordinator composing GameEngine, PhysicsWorld, RobotPlayer & QuestionManager
├── js/
│   ├── config.js           # Shared configuration, colors, centralized states, and 5 planned levels
│   ├── input.js            # Keyboard & pointer InputManager with logical canvas conversion
│   ├── physics.js          # Reusable Entity, Collision (AABB/Circle/Bounds), and PhysicsWorld
│   ├── engine.js           # Reusable GameEngine (rAF loop, update/render separation, state machine, 16:9 DPI scaling)
│   ├── sound.js            # Procedural Web Audio synthesizer and Sound ON/OFF manager
│   ├── background.js       # Futuristic AI lab backdrop (beams, racks, monitors, particles)
│   ├── robot.js            # Cute animated laboratory mascot ("G0396-Bot") for menus
│   ├── player.js           # Animated RobotPlayer character (idle, walk, run, interact)
│   ├── questions.js        # AI question database across all 5 levels & Easy/Medium/Hard difficulties
│   ├── questionManager.js  # Reusable QuestionManager (random selection, answer check, tracking, reset, no duplicates)
│   ├── ui.js               # Reusable glowing sci-fi buttons and glass panel helpers
│   └── menu.js             # Main Menu, How To Play, 5-Sector Level Select, and Playing bay view
├── assets/                 # Directory for future sprites, audio, and UI assets
└── README.md               # Project documentation
```

## Features Implemented

### Phase 1–4 (Preserved)
- **Responsive Single-Screen 16:9 Canvas** with high-DPI scaling and zero scrollbars.
- **Futuristic AI Laboratory Main Menu** with `START GAME`, `HOW TO PLAY`, `LEVEL SELECT` (all 5 sectors), and `SOUND: ON/OFF`.
- **Reusable `GameEngine`**, `InputManager`, and `PhysicsWorld` / `Collision` architecture.
- **Animated `RobotPlayer`:** `WASD` / `Arrow` walking, `Shift` running, `Space` / `E` interaction, and solid boundary/pillar collisions.

### Phase 5 (AI Question System)
- **Question Database (`js/questions.js`):** 30 curated AI questions covering AI Fundamentals, Data, Algorithms, Machine Learning, and Neural Networks across all 5 levels and Easy/Medium/Hard difficulties, each with 4 options and 1 correct answer.
- **Reusable `QuestionManager` (`js/questionManager.js`):** Supports filtered queries, random selection without duplicates within a session, answer checking, score/accuracy tracking, and `reset()`.

## Running in a Browser

Open `index.html` directly, or serve locally:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).
