/**
 * @file Painting.js
 * @class Painting
 * @extends SceneObject
 * @desc Representation of a painting object.
 */

import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc Painting object with a frame and an image.
 */

class Painting extends SceneObject {

  /**
   * Constructs a Painting object representing a painting.
   * @constructor
   * @param {String} name - Name of the painting object.
   * @param {number} x - The x-coordinate of the painting's position.
   * @param {number} y - The y-coordinate of the painting's position.
   * @param {number} z - The z-coordinate of the painting's position.
   * @param {number} width - The width of the painting.
   * @param {number} height - The height of the painting.
   * @param {String} imagePath - The path to the image for the painting.
   * @param {String} frameTexturePath - The path to the texture for the frame.
   */

  constructor(name, x, y, z, width, height, imagePath, frameTexturePath) {
    super(name, x, y, z);
    this.width = width;
    this.height = height;
    this.imagePath = imagePath;
    this.frameTexturePath = frameTexturePath;
    this.buildPainting();
  }

  /**
   * Builds the painting object.
   */
  
  buildPainting() {
    const textureLoader = new THREE.TextureLoader();
    const paintingTexture = textureLoader.load(this.imagePath);
    const frameTexture = textureLoader.load(this.frameTexturePath);

    const frameGeometry = new THREE.BoxGeometry(this.width, this.height, 0.1);
    const frameMaterial = new THREE.MeshPhongMaterial({
      map: frameTexture,
      bumpMap: frameTexture,
      bumpScale: 0.05,
      shininess: 30,
    });

    const frame = new THREE.Mesh(frameGeometry, frameMaterial);

    const canvasGeometry = new THREE.PlaneGeometry(
      this.width - 0.2,
      this.height - 0.2
    );
    const canvasMaterial = new THREE.MeshBasicMaterial({
      map: paintingTexture,
    });

    const canvas = new THREE.Mesh(canvasGeometry, canvasMaterial);
    canvas.position.z = 0.051;
    const paintingGroup = new THREE.Group();
    paintingGroup.add(frame);
    paintingGroup.add(canvas);

    this.addSubObject(paintingGroup);
  }
}

export { Painting };
