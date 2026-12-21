import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc Simple window with borders and pane.
 */
class Window extends SceneObject {
  /**
   * Constructs a Window object representing a window.
   * @constructor
   * @param {String} name - name of the object
   * @param {number} x - The x-coordinate of the window's position.
   * @param {number} y - The y-coordinate of the window's position.
   * @param {number} z - The z-coordinate of the window's position.
   * @param {number} width - The width of the window.
   * @param {number} height - The height of the window.
   * @param {String} frameTexturePath - The path to the texture for the frame.
   */

  constructor(name, x, y, z, width, height, frameTexturePath) {
    super(name, x, y, z);
    this.width = width;
    this.height = height;
    this.frameTexturePath = frameTexturePath;
    this.buildWindow();
  }

  buildWindow() {
    const textureLoader = new THREE.TextureLoader();
    const frameTexture = textureLoader.load(this.frameTexturePath);

    const windowGroup = new THREE.Group();

    // Add the frame
    const frameWidth = 0.25;
    const frameDepth = 0.3;
    const frameMaterial = new THREE.MeshPhongMaterial({
      map: frameTexture,
      bumpMap: frameTexture,
      bumpScale: 0.05,
      shininess: 30,
    });

    const createFrame = (width, height, depth) => {
      return new THREE.BoxGeometry(width, height, depth);
    };

    const frames = [
      {
        geometry: createFrame(
          this.width + frameWidth * 2,
          frameWidth * 1.5,
          frameDepth
        ),
        position: [0, this.height / 2 + frameWidth * 0.75, frameDepth / 2],
      },
      {
        geometry: createFrame(
          this.width + frameWidth * 3,
          frameWidth * 2,
          frameDepth * 2
        ),
        position: [0, -this.height / 2 - frameWidth, frameDepth],
      },
      {
        geometry: createFrame(
          frameWidth,
          this.height + frameWidth * 2,
          frameDepth
        ),
        position: [-this.width / 2 - frameWidth / 2, 0, frameDepth / 2],
      },
      {
        geometry: createFrame(
          frameWidth,
          this.height + frameWidth * 2,
          frameDepth
        ),
        position: [this.width / 2 + frameWidth / 2, 0, frameDepth / 2],
      },
    ];

    frames.forEach((frame) => {
      const mesh = new THREE.Mesh(frame.geometry, frameMaterial);
      mesh.position.set(
        frame.position[0],
        frame.position[1],
        frame.position[2] + 0.1
      );
      windowGroup.add(mesh);
    });

    // Add the panes
    const paneWidth = 0.08;
    const paneDepth = 0.01;
    const paneMaterial = new THREE.MeshPhongMaterial({
      color: 0xdddddd,
      shininess: 100,
      metalness: 0.5,
    });

    const horizontalPane = new THREE.Mesh(
      new THREE.BoxGeometry(this.width, paneWidth, paneDepth),
      paneMaterial
    );
    horizontalPane.position.set(0, 0, paneDepth / 2 + 0.2);
    windowGroup.add(horizontalPane);

    const verticalPane = new THREE.Mesh(
      new THREE.BoxGeometry(paneWidth, this.height, paneDepth),
      paneMaterial
    );
    verticalPane.position.set(0, 0, paneDepth / 2 + 0.2);
    windowGroup.add(verticalPane);

    // Add the corner decorations
    const cornerSize = 0.3;
    const corners = [
      {
        position: [
          -this.width / 2 - frameWidth / 2,
          this.height / 2 + frameWidth / 2,
          frameDepth / 2,
        ],
        rotation: 0,
      },
      {
        position: [
          this.width / 2 + frameWidth / 2,
          this.height / 2 + frameWidth / 2,
          frameDepth / 2,
        ],
        rotation: Math.PI / 2,
      },
      {
        position: [
          -this.width / 2 - frameWidth / 2,
          -this.height / 2 - frameWidth / 2,
          frameDepth / 2,
        ],
        rotation: -Math.PI / 2,
      },
      {
        position: [
          this.width / 2 + frameWidth / 2,
          -this.height / 2 - frameWidth / 2,
          frameDepth / 2,
        ],
        rotation: Math.PI,
      },
    ];

    corners.forEach((corner) => {
      const cornerDecor = new THREE.Mesh(
        new THREE.BoxGeometry(cornerSize, cornerSize, frameDepth),
        frameMaterial
      );
      cornerDecor.position.set(
        corner.position[0],
        corner.position[1],
        corner.position[2] + 0.1
      );
      cornerDecor.rotation.z = corner.rotation;
      windowGroup.add(cornerDecor);
    });

    this.addSubObject(windowGroup);
  }
}

export { Window };
