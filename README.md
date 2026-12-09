# niraletter.tech — Portfolio

Personal portfolio for **Nirakar Bogati (`N1R4`) — Full Stack Engineer**, styled after the [OpenCode Docs](https://opencode.ai/docs/) layout.

## Features
- **OpenCode Docs Layout**: Neutral grey palette (`#0c0c0c` dark / `#fbfbfb` light), square corners, bracketed `[ - ]` / `[ ]` sidebar navigation, top section tabs, `Ctrl K` search palette, and right-hand `CONTENTS` rail.
- **Dark & Light Mode**: Persistent toggle (`T` shortcut or header control) synced live across CSS tokens and the 3D scene.
- **Interactive 3D Playground**: Built with Three.js (`icosahedron`, `torus knot`, `lattice`, and `particles`) with drag-to-orbit, mouse parallax, and click shockwave pulses.
- **Tech Stack with Icons**: Full stack frontend, backend/data, and Linux/systems stack.
- **Projects ("Working on it")**: Playful interactive bug-squash terminal mini-game while projects are being curated.
- **Adaptive Pointer & Live Multi-Visitor Cursors**: Background-reactive `mix-blend-mode: difference` reticle cursor + real-time multi-visitor mouse tracking with randomly assigned fun codenames (via WebSocket MQTT pub/sub + `BroadcastChannel`).

## Local Preview
Open `index.html` via any static HTTP server:
```bash
python3 -m http.server 4173
```

## Hosting
Deployed via **GitHub Pages** and connected to **`niraletter.tech`**.
