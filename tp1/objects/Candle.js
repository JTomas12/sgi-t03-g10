/**
 * @file Candle.js
 * @class Candle
 * @extends SceneObject
 * @desc Representation of a candle object.
 */

import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc Candle object with a flame
 */
class Candle extends SceneObject {
  /**
   * Constructs a Candle object with a flame
   * @constructor
   * @param {String} name - name of the object
   * @param {number} x - The x-coordinate of the candle's position.
   * @param {number} y - The y-coordinate of the candle's position.
   * @param {number} z - The z-coordinate of the candle's position.
   * @param {number} radius - The radius of the candle.
   * @param {number} height - The height of the candle.
   */
  constructor(name, x, y, z, radius = 0.04, height = 0.30) {
    super(name, x, y, z);

    this.radius = radius;
    this.height = height;

    // Load the textures
    const textureLoader = new THREE.TextureLoader();
    const candleTexture = textureLoader.load("./textures/candle_texture.jpeg");
    const flameTexture = textureLoader.load("./textures/flame_texture.jpg");

    this.candleMaterial = new THREE.MeshStandardMaterial({
      map: candleTexture,
    });

    this.flameMaterial = new THREE.MeshPhongMaterial({
      map: flameTexture,
      emissive: "#ff6600",
      shininess: 100,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });

    this.buildCandle();
  }

  /**
   * Builds the candle with a flame
   */
  buildCandle() {
    // Create the candle body
    const candleBodyGeometry = new THREE.CylinderGeometry(
      this.radius,
      this.radius,
      this.height * 0.9,
      32
    );
    const candleBody = new THREE.Mesh(candleBodyGeometry, this.candleMaterial);
    candleBody.position.set(0, this.height * 0.45, 0);

    // Create the candle top (cone shape)
    const candleTopGeometry = new THREE.ConeGeometry(
      this.radius,
      this.height * 0.1,
      32
    );
    const candleTop = new THREE.Mesh(candleTopGeometry, this.candleMaterial);
    candleTop.position.set(0, this.height * 0.95, 0);

    // Set a consistent flame radius
    const flameRadius = this.radius * 0.6;

    // Create the flame base (inverted cone)
    const flameBaseHeight = this.height * 0.05; // Shorter base flame
    const flameBaseGeometry = new THREE.ConeGeometry(
      flameRadius,
      flameBaseHeight,
      16
    );
    const flameBase = new THREE.Mesh(flameBaseGeometry, this.flameMaterial);
    flameBase.position.set(0, this.height + flameBaseHeight / 2, 0);
    flameBase.rotation.x = Math.PI; // Flip the cone upside down

    // Create the flame top (larger cone)
    const flameTopHeight = this.height * 0.2;
    const flameTopGeometry = new THREE.ConeGeometry(
      flameRadius,
      flameTopHeight,
      16
    );
    const flameTop = new THREE.Mesh(flameTopGeometry, this.flameMaterial);
    flameTop.position.set(
      0,
      this.height + flameBaseHeight + flameTopHeight / 2,
      0
    );

    // Add all parts as sub-objects
    this.addSubObject(candleBody);
    this.addSubObject(candleTop);
    this.addSubObject(flameBase);
    this.addSubObject(flameTop);
  }
}

export { Candle };
