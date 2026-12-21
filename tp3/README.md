# TP3 · Balloon Challenge FEUP

[SGI 2024/2025](../README.md) · T03G10 · David Castro and João Teixeira

![Balloon race menu above the track](screenshots/scene.png)

## Start a race

1. Type a player name using up to 12 letters or digits. Press **Enter**.
2. Click a balloon in the player park. Click one of the two balloons on the track to choose a starting position.
3. Select an opponent balloon in the second park. Press **W** to start the timer and the opponent’s movement.

| Input | Action |
|---|---|
| W / S | Climb or descend one wind layer |
| Space | Pause or resume a race |
| M | Toggle the menu while paused |
| Escape | Reset during an unpaused race |
| Camera panel | Switch viewpoints |

| Balloon selection | Circuit layout |
|---|---|
| ![Balloon park](screenshots/park.png) | ![Track from above](screenshots/basics.png) |

## Implementation

- [Track](objects/Track.js) builds the circuit and generates keyframes for the automated competitor.
- [Balloon](objects/Balloon.js) maps altitude to wind direction and handles motion. The layers run from still air through north, south, east and west.
- [ObjectSelector](helpers/ObjectSelector.js) casts a ray from the cursor through the active camera to identify selected objects.
- [Obstacle](objects/Obstacle.js) and [PowerUp](objects/PowerUp.js) use shader uniforms to animate their surfaces. [Firework](objects/Firework.js) updates particles over time.

The first- and third-person cameras can drift toward the scene origin. Switch to the overhead camera to see the full course.
