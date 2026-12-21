# SGI 2024/2025

**Interactive Computer Graphics · FEUP · T03G10**  
David Castro and João Teixeira

Three browser projects built with JavaScript, Three.js and WebGL. We started by modelling a room, moved the description of an entire courtyard into JSON, then built a balloon race where the player steers by changing altitude.

![Balloon Challenge FEUP, with the circuit and wind-layer balloons](tp3/screenshots/scene.png)

## Run locally

From the repository root, start a local server with Python 3.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open [the project gallery](http://127.0.0.1:8000/) in a desktop browser with WebGL and import map support. On Windows, use `py` if needed. Serve the whole repository so each project can reach the shared modules in `vendor/three`. Opening an HTML file directly can block module and asset loading.

| Project | Try this | Implementation |
|---|---|---|
| [TP1 · Interior](tp1/README.md) | Switch to the top camera and adjust the spotlight to see how shadows change. | [Object hierarchy](tp1/objects/SceneObject.js), [Bézier drawing](tp1/objects/Board.js), [NURBS surfaces](tp1/objects/MyNurbsBuilder.js) |
| [TP2 · Courtyard](tp2/README.md) | Toggle wireframe and compare the geometry from two cameras. | [Scene description](tp2/scenes/demo/demo.json), [parser](tp2/parser/), [scene loader](tp2/MyContents.js) |
| [TP3 · Balloon Challenge FEUP](tp3/README.md) | Change wind layers to navigate the track against an automated opponent. | [Balloon movement](tp3/objects/Balloon.js), [raycasting](tp3/helpers/ObjectSelector.js), [shaders](tp3/shaders/) |

| TP1 · Modelling and light | TP2 · Scene loading |
|---|---|
| ![Dining table, spotlight and interactive controls](tp1/screenshots/project.png) | ![Desert courtyard and shelter](tp2/screenshots/main.png) |

## How steering works

Each altitude selects a different horizontal wind vector. At ground level the air is still. Above it, the four layers move the balloon north, south, east or west. The opponent follows keyframes generated from the track. The player has to anticipate turns and change layers early enough to stay on course.

Type a name and press **Enter**. Choose your balloon, a starting position and an opponent balloon. Press **W** to begin the race and climb, **S** to descend and **Space** to pause. [See the complete controls](tp3/README.md).

## About this edition

This portfolio copy retains the original assignment structure. It adds a gallery, replaces two personal portraits with landscape textures and includes local Three.js 0.156.1 modules. The race menu supports Enter and reuses a single picking listener across camera changes.

The original team developed these projects for SGI at the Faculty of Engineering of the University of Porto. Course support code and media retain their respective ownership. See [third-party notes](CREDITS.md).
