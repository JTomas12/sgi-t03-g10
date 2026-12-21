/**
 * @file Newspaper.js
 * @class Newspaper
 * @extends SceneObject
 * @desc Representation of an open newspaper object.
 */

import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";
import { MyNurbsBuilder } from "./MyNurbsBuilder.js";

/**
 * @class
 * @classdesc Open newspaper object with pages on both sides.
 */

class Newspaper extends SceneObject {

  /**
   * Constructs a Newspaper object representing an open newspaper.
   * @constructor
   * @param {String} name - Name of the newspaper object.
   * @param {number} x - The x-coordinate of the newspaper's position.
   * @param {number} y - The y-coordinate of the newspaper's position.
   * @param {number} z - The z-coordinate of the newspaper's position.
   * @param {number} [ang=0] - The angle of the newspaper.
    */

  constructor(name, x, y, z, ang = 0) {
    super(name, x, y, z, ang);

    this.materialProps = {
      diffuseColor: "#F5F5F5",
      specularColor: "#FFFFFF",
      shininess: 15,
      opacity: 0.98,
    };

    this.dimensions = {
      width: 3,
      height: 3,
      curvature: 1.2,
      spacing: -0.2, // Space between left and right sides
    };

    this.nurbsBuilder = new MyNurbsBuilder();
    this.build();
  }

  // Generate control points for the NURBS surface
  generateControlPoints(
    curveDepth,
    offset = 0,
    heightAdjust = 0,
    isRightSide = true
  ) {
    const w = this.dimensions.width;
    const h = this.dimensions.height;

    if (isRightSide) {
      // Left side control points
      return [
        [
          [-w / 2, -h / 2, 0.0, 1],
          [-w / 2, h / 2, 0.0, 1],
        ],
        [
          [-w / 6 + offset, -h / 2, curveDepth * 0.7, 1],
          [-w / 6 + offset, h / 2, curveDepth * 0.7, 1],
        ],
        [
          [w / 6 + offset, -h / 2, curveDepth, 1],
          [w / 6 + offset, h / 2, curveDepth, 1],
        ],
        [
          [w / 2 + offset, -h / 2, curveDepth * 0.3 + heightAdjust, 1],
          [w / 2 + offset, h / 2, curveDepth * 0.3 + heightAdjust, 1],
        ],
      ];
    } else {
      // Right side control points (mirrored)
      return [
        [
          [-w / 2 + offset, -h / 2, curveDepth * 0.3 + heightAdjust, 1],
          [-w / 2 + offset, h / 2, curveDepth * 0.3 + heightAdjust, 1],
        ],
        [
          [-w / 6 + offset, -h / 2, curveDepth, 1],
          [-w / 6 + offset, h / 2, curveDepth, 1],
        ],
        [
          [w / 6 + offset, -h / 2, curveDepth * 0.7, 1],
          [w / 6 + offset, h / 2, curveDepth * 0.7, 1],
        ],
        [
          [w / 2, -h / 2, 0.0, 1],
          [w / 2, h / 2, 0.0, 1],
        ],
      ];
    }
  }

  // Create material for the newspaper pages
  createMaterial(texturePath, index, isRightSide = true) {
    const texture = new THREE.TextureLoader().load(texturePath);
    texture.anisotropy = 16;
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;

    // Create paper texture effect
    const normalMap = new THREE.TextureLoader().load(
      "./textures/newspaper-texture.jpg"
    );

    // Different texture rotation for left and right sides
    if (isRightSide) {
      texture.rotation = Math.PI;
      texture.center.set(0.5, 0.5);
    }

    return new THREE.MeshPhysicalMaterial({
      map: texture,
      normalMap: normalMap,
      normalScale: new THREE.Vector2(0.1, 0.1),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: this.materialProps.opacity,
      shininess: this.materialProps.shininess,
      specular: new THREE.Color(this.materialProps.specularColor),
      roughness: 0.7,
      metalness: 0.0,
      clearcoat: 0.05,
      clearcoatRoughness: 0.8,
      color: new THREE.Color(0xfafafa).multiplyScalar(1 - index * 0.02),
    });
  }

  // Create a set of pages for the newspaper
  createPageSet(isRightSide = true) {
    const group = new THREE.Group();
    const numLayers = 4;
    const layers = [];

    for (let i = 0; i < numLayers; i++) {
      const material = this.createMaterial(
        "./textures/newspaper-texture.jpg",
        i,
        isRightSide
      );

      const curveDepth = this.dimensions.curvature * (1 - i * 0.2);
      const offset = i * 0.1;
      const heightAdjust = i * 0.1;

      const geometry = this.nurbsBuilder.build(
        this.generateControlPoints(
          curveDepth,
          offset,
          heightAdjust,
          isRightSide
        ),
        3,
        1,
        20,
        20
      );

      const layer = new THREE.Mesh(geometry, material);

      // Layer positioning
      layer.position.y = i * 0.01;
      layer.position.z = -i * 0.01;

      // Position right side pages
      if (isRightSide) {
        layer.position.x = this.dimensions.width + this.dimensions.spacing;
      }

      layer.castShadow = true;
      layer.receiveShadow = true;

      layers.push(layer);
      group.add(layer);
    }

    return { group, layers };
  }

  // Build the newspaper object
  build() {
    const newspaperGroup = new THREE.Group();

    // Create left and right page sets
    const leftPages = this.createPageSet(false);
    const rightPages = this.createPageSet(true);

    // Add both sets to the main group
    newspaperGroup.add(leftPages.group);
    newspaperGroup.add(rightPages.group);

    // Create center fold effect
    const foldGeometry = new THREE.BoxGeometry(
      0.1,
      this.dimensions.height,
      0.1
    );
    const foldMaterial = new THREE.MeshPhongMaterial({
      color: 0x222222,
      transparent: true,
      opacity: 0.1,
    });
    const centerFold = new THREE.Mesh(foldGeometry, foldMaterial);
    centerFold.position.x =
      this.dimensions.width / 2 + this.dimensions.spacing / 2;
    newspaperGroup.add(centerFold);

    // Setup animations for both sides
    this.setupPageAnimation([...leftPages.layers, ...rightPages.layers]);

    // Add the complete newspaper to the scene
    this.addSubObject(newspaperGroup);
  }

  setupPageAnimation(layers) {
    const animate = () => {
      layers.forEach((layer, index) => {
        const time = Date.now() * 0.001;
        const amplitude = 0.002 * ((index % 4) + 1); // Reset amplitude every 4 layers
        const phase = index < 4 ? 0 : Math.PI; // Opposite phase for right side
        layer.position.y = Math.sin(time + index + phase) * amplitude;
      });
      requestAnimationFrame(animate);
    };
    animate();
  }
}

export { Newspaper };
