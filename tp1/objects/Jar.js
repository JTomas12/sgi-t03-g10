/**
 * @file Jar.js
 * @class Jar
 * @extends SceneObject
 * @desc Representation of a jar object with a complex shape and decorative bands.
 */

import { SceneObject } from "./SceneObject.js";
import { MyNurbsBuilder } from "./MyNurbsBuilder.js";
import * as THREE from "three";

/**
 * @class
 * @classdesc Jar object with a complex shape and decorative bands.
 */

class Jar extends SceneObject {

  /**
   * Constructs a Jar object with a complex shape and decorative bands.
   * @constructor
   * @param {String} name - Name of the jar object.
   * @param {number} x - The x-coordinate of the jar's position.
   * @param {number} y - The y-coordinate of the jar's position.
   * @param {number} z - The z-coordinate of the jar's position.
   * @param {number} ang - The angle of the jar.
   */
  
  constructor(name, x = 0, y = 0, z = 0, ang = 0) {
    super(name, x, y, z, ang);

    // Load texture
    const textureLoader = new THREE.TextureLoader();
    const jarTexture = textureLoader.load("./textures/jar_texture.jpg");

    // Configure texture
    jarTexture.wrapS = THREE.RepeatWrapping;
    jarTexture.wrapT = THREE.RepeatWrapping;
    jarTexture.repeat.set(2, 2); // Adjust texture repetition

    this.material = new THREE.MeshPhongMaterial({
      map: jarTexture,
      transparent: false,
      opacity: 1,
      side: THREE.DoubleSide,
      shininess: 100,
    });

    // Material for decorative elements with texture blend
    this.decorMaterial = new THREE.MeshPhongMaterial({
      map: jarTexture,
      color: 0x8b4513, // This will blend with the texture
      transparent: false,
      side: THREE.DoubleSide,
      shininess: 50,
    });

    this.nurbsBuilder = new MyNurbsBuilder();
    this.build();
  }

  build() {
    // Enhanced control points for half of the jar with more complex shape
    const controlPoints1 = [
      // U = 0 (left side)
      [
        [-3.5, 0, 0, 1], // Base bottom
        [-4.0, 1, 0, 1], // Base rim
        [-6.5, 3, 0, 1], // Lower belly
        [-7.0, 7, 0, 1], // Mid belly
        [-6.0, 11, 0, 1], // Upper belly
        [-4.0, 14, 0, 1], // Shoulder
        [-2.5, 16, 0, 1], // Neck start
        [-2.0, 17, 0, 1], // Neck middle
        [-2.5, 18, 0, 1], // Neck end
        [-3.5, 19, 0, 1], // Rim base
        [-3.0, 20, 0, 1], // Rim top
      ],
      // U = 1 (middle)
      [
        [0, 0, 3.5, 1], // Base bottom
        [0, 1, 4.0, 1], // Base rim
        [0, 3, 6.5, 1], // Lower belly
        [0, 7, 7.0, 1], // Mid belly
        [0, 11, 6.0, 1], // Upper belly
        [0, 14, 4.0, 1], // Shoulder
        [0, 16, 2.5, 1], // Neck start
        [0, 17, 2.0, 1], // Neck middle
        [0, 18, 2.5, 1], // Neck end
        [0, 19, 3.5, 1], // Rim base
        [0, 20, 3.0, 1], // Rim top
      ],
      // U = 2 (right side)
      [
        [3.5, 0, 0, 1], // Base bottom
        [4.0, 1, 0, 1], // Base rim
        [6.5, 3, 0, 1], // Lower belly
        [7.0, 7, 0, 1], // Mid belly
        [6.0, 11, 0, 1], // Upper belly
        [4.0, 14, 0, 1], // Shoulder
        [2.5, 16, 0, 1], // Neck start
        [2.0, 17, 0, 1], // Neck middle
        [2.5, 18, 0, 1], // Neck end
        [3.5, 19, 0, 1], // Rim base
        [3.0, 20, 0, 1], // Rim top
      ],
    ];

    // Create mirrored control points for the back half
    const controlPoints2 = controlPoints1.map((row) =>
      row.map((point) => [point[0], point[1], -point[2], point[3]])
    );

    // Create both halves of the jar with UV coordinates for texture mapping
    const frontGeometry = this.nurbsBuilder.build(
      controlPoints1,
      2, // degree U
      10, // degree V
      40, // samples U
      40 // samples V
    );

    // Generate proper UV coordinates for better texture mapping
    frontGeometry.computeBoundingBox();
    const boundingBox = frontGeometry.boundingBox;
    const uvs = frontGeometry.attributes.uv;
    const positions = frontGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      const normalizedY =
        (y - boundingBox.min.y) / (boundingBox.max.y - boundingBox.min.y);
      uvs.setXY(i, uvs.getX(i) * 2, normalizedY * 2); // Adjust UV scaling here
    }

    const backGeometry = this.nurbsBuilder.build(
      controlPoints2,
      2, // degree U
      10, // degree V
      40, // samples U
      40 // samples V
    );

    // Apply same UV mapping to back geometry
    backGeometry.computeBoundingBox();
    const backUvs = backGeometry.attributes.uv;
    const backPositions = backGeometry.attributes.position;
    for (let i = 0; i < backPositions.count; i++) {
      const y = backPositions.getY(i);
      const normalizedY =
        (y - backGeometry.boundingBox.min.y) /
        (backGeometry.boundingBox.max.y - backGeometry.boundingBox.min.y);
      backUvs.setXY(i, backUvs.getX(i) * 2, normalizedY * 2);
    }

    const frontHalf = new THREE.Mesh(frontGeometry, this.material);
    const backHalf = new THREE.Mesh(backGeometry, this.material);

    // Enable shadows for the jar
    frontHalf.castShadow = true;
    frontHalf.receiveShadow = true;

    backHalf.castShadow = true;
    backHalf.receiveShadow = true;

    // Create bottom circle with proper UV coordinates
    const bottomGeometry = new THREE.CircleGeometry(3.5, 32);
    const bottomUvs = bottomGeometry.attributes.uv;
    for (let i = 0; i < bottomUvs.count; i++) {
      bottomUvs.setXY(i, bottomUvs.getX(i) * 2, bottomUvs.getY(i) * 2);
    }
    const bottomCircle = new THREE.Mesh(bottomGeometry, this.material);
    bottomCircle.rotation.x = Math.PI / 2;
    bottomCircle.position.y = 0;

    // Add decorative bands
    this.addDecorativeBands();

    // Add all parts to the scene object
    this.addSubObject(frontHalf);
    this.addSubObject(backHalf);
    this.addSubObject(bottomCircle);
  }

  /**
   * Adds decorative bands to the jar.
   */
  addDecorativeBands() {
    // Lower decorative band
    const lowerBand = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.3, 16, 32),
      this.decorMaterial
    );
    lowerBand.position.y = 7;
    this.addSubObject(lowerBand);

    // Upper decorative band
    const upperBand = new THREE.Mesh(
      new THREE.TorusGeometry(4.0, 0.2, 16, 32),
      this.decorMaterial
    );
    upperBand.position.y = 14;
    this.addSubObject(upperBand);

    // Inner part of the jar
    const innerPart = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.15, 16, 32),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    innerPart.position.y = 17;
    this.addSubObject(innerPart);
  }
}

export { Jar };
