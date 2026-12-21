# TP1 · Modelling a room

[SGI 2024/2025](../README.md) · T03G10 · David Castro and João Teixeira

![Room overview with light and camera controls](screenshots/project.png)

The room combines a table setting, a mirror, a bookshelf and a wall drawing. Use the camera menu to compare perspective and orthographic views. Move the chairs, hide individual objects or change the spotlight angle, penumbra and intensity.

| Cake and candle | Curved flower vase | Bézier drawing |
|---|---|---|
| ![Cake with a slice removed](screenshots/cake.png) | ![Flower and jar](screenshots/flower.png) | ![Car drawn with curves](screenshots/beetle.png) |

The [scene assembly](MyContents.js) positions objects built on a shared [SceneObject](objects/SceneObject.js) class. The [drawing](objects/Board.js) uses cubic and quadratic Bézier curves. The [NURBS builder](objects/MyNurbsBuilder.js) turns control points into curved surfaces.

A seam may be visible where the landscape edges meet. The portfolio version uses landscapes in the two picture frames.
