/**
 * @file Balloon
 * @class Balloon
 * @extends SceneObject
 * @desc Representation of a balloon object.
 */

import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

/**
 * @class
 * @classdesc Balloon
 */
class Balloon extends SceneObject {
  /**
   * Constructs a balloon object.
   * @constructor
   * @param {String} name - name of the object
   * @param {number} x - The x-coordinate of the balloon's position.
   * @param {number} y - The y-coordinate of the balloon's position.
   * @param {number} z - The z-coordinate of the balloon's position.
   * @param {number} size - Size of the balloon.
   * @param {number} texture - Texture of the balloon.
   */
  constructor(name, x, y, z, size = 1, texturePath = null) {
    // Call the constructor of the parent class 'Object'
    super(name, x, y, z);
    this.size = size;
    this.texturePath = texturePath;
    this.lod = new THREE.LOD();
    this.detailed = new THREE.Group();

    // Initialize movement properties
    this.targetY = y;
    this.windLayer = 0;
    this.maxLayers = 4;
    this.windSpeed = [0.02];
    this.windDirections = [
      new THREE.Vector3(0, 0, 0), // No wind
      new THREE.Vector3(0, 0, 1), // North
      new THREE.Vector3(0, 0, -1), // South
      new THREE.Vector3(1, 0, 0), // East
      new THREE.Vector3(-1, 0, 0), // West
    ];

    // Track-related properties
    this.track = null;
    this.vouchers = 0; // Counter for obstacle bypasses
    this.isPenalized = false;

    // Animation properties
    this.keyframes = [];
    this.currentKeyframeIndex = 0;
    this.animationTime = 0;
    this.animationDuration = 120;
    this.isAutonomous = false;
    this.clock = new THREE.Clock(); // Initialize the clock here

    this.isPaused = false;
    this.savedState = null;

    this.buildBalloon();
  }

  buildBalloon() {
    const balloonGeometry = new THREE.SphereGeometry(this.size, 32, 32);
    let balloonMaterial;
    if (this.texturePath) {
      const textureLoader = new THREE.TextureLoader();
      const texture = textureLoader.load(this.texturePath);
      balloonMaterial = new THREE.MeshPhongMaterial({ map: texture });
    } else {
      balloonMaterial = new THREE.MeshPhongMaterial({ color: 0xff5555 });
    }

    const balloonMesh = new THREE.Mesh(balloonGeometry, balloonMaterial);
    balloonMesh.position.y = this.size + 0.5;
    balloonMesh.castShadow = true;
    this.detailed.add(balloonMesh);

    // Create the basket
    const basketGeometry = new THREE.BoxGeometry(
      this.size / 1.5,
      this.size / 2,
      this.size / 1.5
    );
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load("./textures/basket.jpg");
    const basketMaterial = new THREE.MeshPhongMaterial({ map: texture });
    const basketMesh = new THREE.Mesh(basketGeometry, basketMaterial);
    basketMesh.position.y = 0;
    basketMesh.castShadow = true;
    this.detailed.add(basketMesh);

    this.addRopes();
    this.lod.addLevel(this.detailed, 0);

    const billboardMaterial = new THREE.SpriteMaterial({
      map: this.texturePath
        ? new THREE.TextureLoader().load(this.texturePath)
        : null,
      color: this.texturePath ? 0xffffff : balloonMaterial.color,
    });

    const billboardSprite = new THREE.Sprite(billboardMaterial);
    billboardSprite.scale.set(this.size * 2, this.size * 2, 1);
    billboardSprite.position.y = this.size + 0.5;

    const basketSpriteMaterial = new THREE.SpriteMaterial({
      map: texture,
    });
    const basketSprite = new THREE.Sprite(basketSpriteMaterial);
    basketSprite.scale.set(this.size, this.size / 2, 1);
    basketSprite.position.y = 0;

    const simplified = new THREE.Group();
    simplified.add(billboardSprite);
    simplified.add(basketSprite);

    this.lod.addLevel(simplified, 50);
    this.addSubObject(this.lod);
  }

  addRopes() {
    const ropeMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
    const ropePoints = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, this.size, 0),
    ];

    for (let i = 0; i < 4; i++) {
      const ropeGeometry = new THREE.BufferGeometry().setFromPoints(ropePoints);
      const rope = new THREE.Line(ropeGeometry, ropeMaterial);
      rope.position.set(
        ((i % 2 === 0 ? 1 : -1) * this.size) / 3,
        0,
        ((i < 2 ? 1 : -1) * this.size) / 3
      );
      this.detailed.add(rope);
    }
  }

  // Method to set the track reference
  setTrack(track) {
    this.track = track;
  }

  // Add a voucher when collecting a power-up
  addVoucher() {
    this.vouchers++;
  }

  // Try to use a voucher to bypass an obstacle
  useVoucher() {
    if (this.vouchers > 0) {
      this.vouchers--;
      return true;
    }
    return false;
  }

  /**
   * Elevates or descends the balloon by changing wind layers.
   * @param {String} direction - "up" or "down".
   */
  elevate(direction) {
    if (direction === "up" && this.windLayer < this.maxLayers) {
      this.windLayer++;
      this.targetY += 0.5;
    } else if (direction === "down" && this.windLayer > 0) {
      this.windLayer--;
      this.targetY -= 0.5;
    }
  }

  /**
   * Gradually moves the balloon to its target Y position.
   */
  updatePositionGradually() {
    const speed = 0.05;
    if (Math.abs(this.position.y - this.targetY) > 0.01) {
      this.position.y += (this.targetY - this.position.y) * speed;
    } else {
      this.position.y = this.targetY;
    }
  }

  /**
   * Updates the position of the balloon based on wind direction and speed.
   */
  updatePositionFromWind() {
    const currentWind = this.windDirections[this.windLayer]
      .clone()
      .multiplyScalar(this.windSpeed);
    this.position.add(currentWind);
  }

  /**
   * Main update method to handle position changes.
   */
  update() {
    if (this.isPaused) {
      return;
    }

    // Check if parent (MyContents) is paused
    if (this.parent?.isPaused) {
      if (this.clock) {
        this.clock.stop();
      }
      return;
    } else if (this.clock && !this.clock.running) {
      this.clock.start();
    }

    if (this.isAutonomous) {
      this.updateKeyframeAnimation();
      return;
    }

    if (this.isPenalized) {
      if (
        Date.now() - this.penaltyStartTime >=
        this.track.config.penaltyTime * 1000
      ) {
        this.isPenalized = false;
        delete this.penaltyStartTime;
      }
      return;
    }

    // Store position before ANY updates
    const previousPosition = this.position.clone();

    // Try gradual height update first
    this.updatePositionGradually();
    if (this.track && !this.track.isPointOnTrack(this.position)) {
      this.position.copy(previousPosition);
      return;
    }

    // Then try wind update
    this.updatePositionFromWind();
    if (this.track && !this.track.isPointOnTrack(this.position)) {
      const hasVoucher = this.useVoucher();
      if (!hasVoucher) {
        this.position.copy(previousPosition);
        this.track.applyPenalty(this, false);
        return;
      }
      this.track.applyPenalty(this, true);
    }
  }

  /**
   * Initializes keyframe-based animation for the balloon object.
   *
   * @param {Array} keyframes - An array of keyframes defining the animation sequence.
   */
  setKeyframes(keyframes) {
    this.keyframes = keyframes;
    this.isAutonomous = true;
    this.currentKeyframeIndex = 0;
    this.animationTime = 0;
    if (this.clock) {
      this.clock.stop();
    }
    this.clock = new THREE.Clock();
    this.clock.start();
  }

  updateKeyframeAnimation() {
    if (this.isPaused || !this.isAutonomous || this.keyframes.length < 2) {
      return;
    }

    const delta = this.clock.getDelta();
    const previousPosition = this.position.clone();

    // Update animation time
    this.animationTime = (this.animationTime + delta) % this.animationDuration;
    const normalizedTime = this.animationTime / this.animationDuration;

    // Find current and next keyframe
    const numKeyframes = this.keyframes.length;
    const totalTime = normalizedTime * numKeyframes;
    const currentIndex = Math.floor(totalTime) % numKeyframes;
    const nextIndex = (currentIndex + 1) % numKeyframes;

    // Calculate interpolation alpha
    const alpha = totalTime - Math.floor(totalTime);

    // Get interpolated state
    const interpolated = this.track.interpolateKeyframes(
      this.keyframes[currentIndex],
      this.keyframes[nextIndex],
      alpha
    );

    // Apply interpolated state
    this.position.copy(interpolated.position);
    this.rotation.copy(interpolated.rotation);
    this.position.y += 2;
  }

  pause() {
    this.isPaused = true;
    // Save current state
    this.savedState = {
      position: this.position.clone(),
      rotation: this.rotation.clone(),
      windLayer: this.windLayer,
      targetY: this.targetY,
    };

    if (this.clock) {
      this.clock.stop();
    }
  }

  resume() {
    this.isPaused = false;
    if (this.clock) {
      this.clock.start();
    }
  }
  /**
   * Gets the current position of the balloon.
   * @returns {THREE.Vector3} - The current position of the balloon.
   */
  getPosition() {
    return this.position.clone();
  }

  checkCollision(otherBalloon) {
    if (!otherBalloon || otherBalloon === this) return false;

    // Calculate distance between balloons
    const distance = this.position.distanceTo(otherBalloon.position);
    const minDistance = (this.size + otherBalloon.size) * 1; // Increased collision radius

    // Create collision spheres for both balloons
    const thisSphere = new THREE.Sphere(this.position, this.size * 1);
    const otherSphere = new THREE.Sphere(
      otherBalloon.position,
      otherBalloon.size * 1
    );

    // Check for sphere intersection
    const collision = thisSphere.intersectsSphere(otherSphere);

    if (collision) {
      console.log(
        `Balloon collision detected! Distance: ${distance}, MinDistance: ${minDistance}`
      );
    }

    return collision;
  }
}

export { Balloon };
