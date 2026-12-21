import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc Simple mirror with frame.
 */
class Mirror extends SceneObject {
  /**
   * Constructs a Mirror object representing a mirror.
   * @constructor
   * @param {String} name - name of the object
   * @param {number} x - The x-coordinate of the mirror's position.
   * @param {number} y - The y-coordinate of the mirror's position.
   * @param {number} z - The z-coordinate of the mirror's position.
   * @param {number} width - The width of the mirror.
   * @param {number} height - The height of the mirror.
   * @param {String} frameTexturePath - The path to the texture for the frame.
   */
  constructor(name, x, y, z, width, height, frameTexturePath) {
    super(name, x, y, z);
    this.width = width;
    this.height = height;
    this.frameTexturePath = frameTexturePath;
    this.buildMirror();
  }

  buildMirror() {
    const mirrorGroup = new THREE.Group();
    const textureLoader = new THREE.TextureLoader();
    const frameTexture = textureLoader.load(this.frameTexturePath);

    // Create frame
    const frameWidth = 0.25;
    const frameDepth = 0.05;
    const frameMaterial = new THREE.MeshPhongMaterial({
      map: frameTexture,
      bumpMap: frameTexture,
      bumpScale: 0.05,
      shininess: 30,
    });

    // Create mirror surface
    const mirrorGeometry = new THREE.PlaneGeometry(this.width, this.height);
    const mirror = new THREE.Reflector(mirrorGeometry, {
      clipBias: 0.003,
      textureWidth: window.innerWidth * window.devicePixelRatio,
      textureHeight: window.innerHeight * window.devicePixelRatio,
      color: 0x777777,
    });
    mirror.position.z = frameDepth / 2;
    mirrorGroup.add(mirror);

    // Create frame pieces
    const frames = [
      // Top frame
      {
        geometry: new THREE.BoxGeometry(
          this.width + frameWidth * 2,
          frameWidth,
          frameDepth
        ),
        position: [0, this.height / 2 + frameWidth / 2, 0],
      },
      // Bottom frame
      {
        geometry: new THREE.BoxGeometry(
          this.width + frameWidth * 2,
          frameWidth,
          frameDepth
        ),
        position: [0, -this.height / 2 - frameWidth / 2, 0],
      },
      // Left frame
      {
        geometry: new THREE.BoxGeometry(
          frameWidth,
          this.height + frameWidth * 2,
          frameDepth
        ),
        position: [-this.width / 2 - frameWidth / 2, 0, 0],
      },
      // Right frame
      {
        geometry: new THREE.BoxGeometry(
          frameWidth,
          this.height + frameWidth * 2,
          frameDepth
        ),
        position: [this.width / 2 + frameWidth / 2, 0, 0],
      },
    ];

    frames.forEach((frame) => {
      const mesh = new THREE.Mesh(frame.geometry, frameMaterial);
      mesh.position.set(...frame.position);
      mirrorGroup.add(mesh);
    });

    // Add corner decorations
    const cornerSize = 0.3;
    const corners = [
      // Top-left corner
      {
        position: [
          -this.width / 2 - frameWidth / 2,
          this.height / 2 + frameWidth / 2,
          0,
        ],
        rotation: 0,
      },
      // Top-right corner
      {
        position: [
          this.width / 2 + frameWidth / 2,
          this.height / 2 + frameWidth / 2,
          0,
        ],
        rotation: Math.PI / 2,
      },
      // Bottom-left corner
      {
        position: [
          -this.width / 2 - frameWidth / 2,
          -this.height / 2 - frameWidth / 2,
          0,
        ],
        rotation: -Math.PI / 2,
      },
      // Bottom-right corner
      {
        position: [
          this.width / 2 + frameWidth / 2,
          -this.height / 2 - frameWidth / 2,
          0,
        ],
        rotation: Math.PI,
      },
    ];

    corners.forEach((corner) => {
      const cornerDecor = new THREE.Mesh(
        new THREE.BoxGeometry(cornerSize, cornerSize, frameDepth),
        frameMaterial
      );
      cornerDecor.position.set(...corner.position);
      cornerDecor.rotation.z = corner.rotation;
      mirrorGroup.add(cornerDecor);
    });

    this.addSubObject(mirrorGroup);
  }
}

export { Mirror };
