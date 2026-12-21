# TP2 · Loading a courtyard from JSON

[SGI 2024/2025](../README.md) · T03G10 · David Castro and João Teixeira

![The courtyard, shelter and perimeter walls](screenshots/main.png)

The [JSON file](scenes/demo/demo.json) describes the courtyard. The [reader](parser/MyFileReader.js) parses it, then [MyContents](MyContents.js) builds the scene graph. Nested objects inherit transformations, and levels of detail allow geometry to change with distance.

Switch cameras in the control panel and toggle wireframe. Look for the wall bump maps, floor mipmaps and the flag’s video texture. Video playback depends on browser codec support.

![Shelter detail](screenshots/shelter.png)

See the [parser documentation](parser/README.md) for the scene format.
