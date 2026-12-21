/**
 * @file OutdoorDisplay
 * @class OutdoorDisplay
 * @extends SceneObject
 * @desc Representation of an outdoor display using spritesheets for text.
 */

import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc OutdoorDisplay
 */
class OutdoorDisplay extends SceneObject {
  /**
   * Constructs an OutdoorDisplay object.
   * @constructor
   * @param {String} name - Name of the object
   * @param {number} x - The x-coordinate of the display position.
   * @param {number} y - The y-coordinate of the display position.
   * @param {number} z - The z-coordinate of the display position.
   * @param {string} spritesheetPath - Path to the spritesheet texture.
   * @param {number} charSize - Size of each character on the spritesheet (in pixels).
   */
  constructor(name, x, y, z, spritesheetPath, charSize = 16) {
    super(name, x, y, z);

    this.spritesheetPath = spritesheetPath;
    this.charSize = charSize;

    this.textureLoader = new THREE.TextureLoader();
    this.texture = null; // Placeholder for the texture
    this.isTextureLoaded = false; // Track loading state

    this.buildDisplay();

    // Load the texture asynchronously
    this.textureLoader.load(
      spritesheetPath,
      (texture) => {
        this.texture = texture;
        this.isTextureLoaded = true;
        this.updateInfo(this.info); // Render initial text once loaded
      },
      undefined,
      (error) => {
        console.error("Failed to load spritesheet:", error);
      }
    );

    this.info = {
      elapsedTime: "0:00",
      laps: 0,
      vouchers: 0,
      airLayer: 0,
    };
  }

  /**
   * Builds the outdoor display.
   */
  buildDisplay() {
    // Create the display plane
    const geometry = new THREE.PlaneGeometry(12, 5);
    const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const displayMesh = new THREE.Mesh(geometry, material);
    displayMesh.position.set(0.8, 0.8, 0); // Centered vertically
    this.addSubObject(displayMesh);

    // Add text container
    this.textContainer = new THREE.Group();
    this.addSubObject(this.textContainer);
  }

  /**
   * Renders text using the spritesheet.
   * @param {string} text - Text to render.
   * @param {number} startX - X position of the first character.
   * @param {number} startY - Y position of the first character.
   */
  renderText(text, startX = 0, startY = 2) {
    if (!this.isTextureLoaded || !this.texture.image) return; // Wait for texture to load

    const columns = 16; // Number of columns
    const rows = 16; // Number of rows
    const charSize = 1 / columns;

    for (let i = 0; i < text.length; i++) {
      const charCode = text[i].charCodeAt(0); // ASCII code for character
      const col = charCode % columns; // Column index
      const row = Math.floor(charCode / columns); // Row index

      // Create a unique material for each character
      const material = new THREE.SpriteMaterial({
        map: this.texture.clone(), // Clone the texture for independent UV mapping
      });

      // Set UV mapping for this character
      material.map.repeat.set(charSize, charSize);
      material.map.offset.set(col * charSize, 1 - (row + 1) * charSize);

      // Create the sprite for the character
      const sprite = new THREE.Sprite(material);
      sprite.scale.set(0.5, 0.5, 1); // Adjust size
      sprite.position.set(startX + i * 0.6, startY, 0.1); // Adjust spacing

      // Add the sprite to the container
      this.textContainer.add(sprite);
    }
  }

  /**
   * Updates the information displayed on the outdoor display.
   * @param {Object} info - Object containing display info.
   */
  updateInfo(info) {
    if (!this.isTextureLoaded) return;
    
    this.info = { ...this.info, ...info };
    this.textContainer.clear();

    // Check for pause state first
    if (this.info.isPaused) {
        this.renderText("GAME PAUSED", -4, 0);
        return;
    }

    // Normal display
    const { elapsedTime, laps, vouchers, airLayer, message } = this.info;

    this.renderText(`Elapsed Time: ${elapsedTime}`, -4, 2);
    this.renderText(`Laps: ${laps || 0}`, -4, 1);
    this.renderText(`Vouchers: ${vouchers || 0}`, -4, 0);
    this.renderText(`Air Layer: ${airLayer || 0}`, -4, -1);

    if (message) {
        this.renderText(message, -4, -2);
    }
  }
}

export { OutdoorDisplay };
