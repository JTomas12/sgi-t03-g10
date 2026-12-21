import * as THREE from "three";

class Track {
  /**
   * Initializes the Track with configuration and processes track points.
   * @param {Array} points - Array of points defining the track's centerline.
   * @param {number} width - Width of the track.
   * @param {number} textureRepeat - Texture repetition factor.
   * @param {boolean} showWireframe - Whether to display the track's wireframe.
   * @param {boolean} visible - Whether the track is visible.
   * @param {boolean} showCenterLine - Whether to display the track's centerline.
   * @param {number} segments - Number of segments for the track geometry.
   */
  constructor(
    points,
    width,
    textureRepeat,
    showWireframe,
    visible,
    showCenterLine,
    segments
  ) {
    this.config = {
      width: width,
      textureRepeat: textureRepeat,
      segments: segments,
      showWireframe: showWireframe,
      visible: visible,
      showCenterLine: showCenterLine,
      penaltyTime: 3,
    };

    this.processTrackPoints(points);
  }

  /**
   * Converts input points to THREE.Vector3 and creates a smooth curve.
   * @param {Array} points - Array of input points.
   */
  processTrackPoints(points) {
    this.trackPoints = points.map(
      (p) =>
        new THREE.Vector3(
          Number.isFinite(p.x) ? p.x : 0,
          0,
          Number.isFinite(p.z) ? p.z : 0
        )
    );
    this.curve = new THREE.CatmullRomCurve3(this.trackPoints, true);
  }

  /**
   * Creates the main track geometry and applies texture/material properties.
   * @returns {THREE.Mesh} - Main track mesh.
   */
  createMainTrack() {
    const geometry = new THREE.TubeGeometry(
      this.curve,
      this.config.segments,
      this.config.width / 2,
      12, // increased radial segments for better texture mapping
      true
    );

    // Calculate track length for proper texture repeat
    let trackLength = 0;
    const points = this.curve.getPoints(100);
    for (let i = 0; i < points.length - 1; i++) {
      trackLength += points[i].distanceTo(points[i + 1]);
    }

    const trackMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      roughness: 0.8,
      metalness: 0.2,
    });

    // Try to load texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      "./textures/track.jpg",
      (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

        // Calculate repeats based on track dimensions
        const widthRepeat = this.config.width / 4; // Adjust this value to change texture width
        const lengthRepeat = trackLength / 4; // Adjust this value to change texture length

        texture.repeat.set(
          lengthRepeat * this.config.textureRepeat,
          widthRepeat
        );
        texture.center.set(0.5, 0.5);

        // Make texture sharper
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.anisotropy = 16;

        trackMaterial.map = texture;
        trackMaterial.needsUpdate = true;
      },
      undefined,
      (err) => console.log("Using fallback material for track")
    );

    return new THREE.Mesh(geometry, trackMaterial);
  }

  /**
   * Creates a barrier offset from the track centerline.
   * @param {number} offset - Offset distance for the barrier.
   * @returns {THREE.Mesh} - Barrier mesh.
   */
  createBarrier(offset) {
    const barrierPoints = [];
    const divisions = this.config.segments;

    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const point = this.curve.getPoint(t);
      const tangent = this.curve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      barrierPoints.push(
        new THREE.Vector3(
          point.x + normal.x * offset,
          point.y + 1.5,
          point.z + normal.z * offset
        )
      );
    }

    const barrierCurve = new THREE.CatmullRomCurve3(barrierPoints, true);
    const geometry = new THREE.TubeGeometry(
      barrierCurve,
      this.config.segments,
      0.5,
      8,
      true
    );

    // Calculate barrier length for proper texture repeat
    let barrierLength = 0;
    for (let i = 0; i < barrierPoints.length - 1; i++) {
      barrierLength += barrierPoints[i].distanceTo(barrierPoints[i + 1]);
    }

    const material = new THREE.MeshStandardMaterial({
      color: 0xcccccc, // Light grey fallback color
      side: THREE.DoubleSide,
      roughness: 0.7,
      metalness: 0.3,
    });

    // Try to load texture
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      "./textures/barrier.jpg",
      (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(barrierLength / 4, 1);
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.anisotropy = 16;
        material.map = texture;
        material.needsUpdate = true;
        material.color.setHex(0xffffff);
      },
      undefined,
      (error) => {
        console.log("Error loading barrier texture:", error);
      }
    );

    return new THREE.Mesh(geometry, material);
  }

  /**
   * Combines the track surface and barriers into a group.
   * @returns {THREE.Group} - Track surface group.
   */
  createTrackSurface() {
    const group = new THREE.Group();

    // Add main track
    const mainTrack = this.createMainTrack();
    mainTrack.receiveShadow = true;
    group.add(mainTrack);

    // Add side barriers
    const leftBarrier = this.createBarrier(-(this.config.width / 2 + 0.3));
    const rightBarrier = this.createBarrier(this.config.width / 2 + 0.3);
    group.add(leftBarrier);
    group.add(rightBarrier);

    return group;
  }

  /**
   * Checks if a point is within track boundaries.
   * @param {THREE.Vector3} point - Point to check.
   * @returns {boolean} - Whether the point is on the track.
   */
  isPointOnTrack(point) {
    // Find the closest point on the curve
    const closestPoint = this.getClosestPointOnTrack(point);
    if (!closestPoint) return false;

    // Calculate distance from point to closest point on curve
    const distance = point.distanceTo(closestPoint);

    // Check if within track width (adding small margin)
    return distance <= this.config.width / 2 + 0.5;
  }

  /**
   * Finds the closest point on the track to a given point.
   * @param {THREE.Vector3} point - Point to check against the track.
   * @returns {THREE.Vector3|null} - Closest point on the track.
   */
  getClosestPointOnTrack(point) {
    const divisions = 200;
    let minDistance = Infinity;
    let closestPoint = null;
    let closestT = 0;

    // Sample points along the curve to find the closest one
    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const curvePoint = this.curve.getPoint(t);
      const distance = point.distanceTo(curvePoint);

      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = curvePoint;
        closestT = t;
      }
    }

    return closestPoint;
  }

  /**
   * Resets a balloon's position to the track and applies penalties.
   * @param {THREE.Object3D} balloon - Balloon object to penalize.
   * @param {boolean} hasVoucher - Whether the penalty is waived.
   * @returns {boolean} - Whether a voucher was used.
   */
  applyPenalty(balloon, hasVoucher = false) {
    // Find closest point on track center
    const divisions = 200;
    let minDistance = Infinity;
    let closestPoint = null;

    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions;
      const curvePoint = this.curve.getPoint(t);
      const distance = balloon.position.distanceTo(curvePoint);

      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = curvePoint;
      }
    }

    // Reset balloon position to track center
    balloon.position.copy(closestPoint);
    balloon.windLayer = 0; // Reset to base layer
    balloon.targetY = closestPoint.y + 2; // Set target Y slightly above track

    if (hasVoucher) {
      return true; // Return true to indicate voucher was used
    }
    // Disable balloon movement
    balloon.isPenalized = true;
    balloon.penaltyStartTime = Date.now();

    return false; // Return false to indicate penalty was applied
  }

  /**
   * Creates a wireframe for the given geometry.
   * @param {THREE.Geometry} geometry - Geometry to create wireframe for.
   * @returns {THREE.Mesh} - Wireframe mesh.
   */
  createWireframe(geometry) {
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });

    return new THREE.Mesh(geometry, wireframeMaterial);
  }

  /**
   * Creates a centerline along the track.
   * @returns {THREE.Line} - Centerline of the track.
   */
  createCenterLine() {
    const points = this.curve.getPoints(this.config.segments);
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0xffff00,
      linewidth: 2,
    });

    return new THREE.Line(lineGeometry, lineMaterial);
  }

  /**
   * Combines all track elements and goal structure into a group.
   * @returns {THREE.Group} - Full track group.
   */
  createTrack() {
    const trackGroup = new THREE.Group();

    const trackSurface = this.createTrackSurface();
    trackSurface.visible = this.config.visible;
    trackGroup.add(trackSurface);

    if (this.config.showWireframe) {
      const mainTrackGeometry = trackSurface.children[0].geometry;
      const wireframe = this.createWireframe(mainTrackGeometry);
      trackGroup.add(wireframe);
    }

    if (this.config.showCenterLine) {
      const centerLine = this.createCenterLine();
      centerLine.position.y = 0.1;
      trackGroup.add(centerLine);
    }

    // Add the goal structure
    const goalStructure = this.createGoalStructure();
    trackGroup.add(goalStructure);

    return trackGroup;
  }

  /**
   * Creates a goal structure for the track.
   * @returns {THREE.Group} - Goal structure group.
   */
  createGoalStructure() {
    const goalGroup = new THREE.Group();

    // Create the arch structure
    const archHeight = 35;
    const archWidth = this.config.width * 1.5;
    const poleRadius = 0.3;

    // Create vertical poles
    const poleGeometry = new THREE.CylinderGeometry(
      poleRadius,
      poleRadius,
      archHeight
    );
    const poleMaterial = new THREE.MeshPhongMaterial({
      color: 0x888888,
      metalness: 0.8,
      roughness: 0.2,
    });

    const leftPole = new THREE.Mesh(poleGeometry, poleMaterial);
    leftPole.position.set(-archWidth / 2, archHeight / 2, 0);

    const rightPole = new THREE.Mesh(poleGeometry, poleMaterial);
    rightPole.position.set(archWidth / 2, archHeight / 2, 0);

    // Create horizontal beam
    const beamGeometry = new THREE.BoxGeometry(archWidth, 1, 1);
    const beamMaterial = new THREE.MeshPhongMaterial({
      color: 0xcc0000,
      metalness: 0.5,
      roughness: 0.5,
    });
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.set(0, archHeight, 0);

    // Create checkered flag banner
    const bannerGeometry = new THREE.PlaneGeometry(archWidth, 3);
    const textureLoader = new THREE.TextureLoader();
    const bannerMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });

    // Create checkered pattern
    const bannerCanvas = document.createElement("canvas");
    const ctx = bannerCanvas.getContext("2d");
    bannerCanvas.width = 512;
    bannerCanvas.height = 64;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = "#000000";
    const squareSize = 32;
    for (let x = 0; x < 512; x += squareSize) {
      for (let y = 0; y < 64; y += squareSize) {
        if ((x + y) % (squareSize * 2) === 0) {
          ctx.fillRect(x, y, squareSize, squareSize);
        }
      }
    }
    const bannerTexture = new THREE.CanvasTexture(bannerCanvas);
    bannerTexture.wrapS = THREE.RepeatWrapping;
    bannerTexture.repeat.set(2, 1);
    bannerMaterial.map = bannerTexture;

    const banner = new THREE.Mesh(bannerGeometry, bannerMaterial);
    banner.position.set(0, archHeight - 2, 0);

    // Add all elements to the group
    goalGroup.add(leftPole);
    goalGroup.add(rightPole);
    goalGroup.add(beam);
    goalGroup.add(banner);

    // Position the goal structure at the starting point
    const startPoint = this.curve.getPoint(0);
    const tangent = this.curve.getTangent(0);
    const angle = Math.atan2(tangent.x, tangent.z);

    goalGroup.position.set(startPoint.x, 0, startPoint.z);
    goalGroup.rotation.y = angle;

    return goalGroup;
  }

  // Select a starting point option
  getStartingPosition(point) {
    const positions = {
      A: { x: 1, y: 2, z: 3 },
      B: { x: 3, y: 2, z: -1 },
    };
    return positions[point];
  }

  // Add these new methods for keyframe animation
  generateKeyframes(numKeyframes = 50) {
    const keyframes = [];
    for (let i = 0; i <= numKeyframes; i++) {
      const t = i / numKeyframes;
      const position = this.curve.getPoint(t);
      const tangent = this.curve.getTangent(t);

      // Calculate rotation to face direction of movement
      const rotation = new THREE.Euler(0, Math.atan2(tangent.x, tangent.z), 0);

      keyframes.push({
        time: t,
        position: position,
        rotation: rotation,
      });
    }
    return keyframes;
  }

  // Get interpolated state between two keyframes
  interpolateKeyframes(keyframe1, keyframe2, alpha) {
    const position = new THREE.Vector3().lerpVectors(
      keyframe1.position,
      keyframe2.position,
      alpha
    );

    // Interpolate rotation (Euler angles)
    const rotation = new THREE.Euler(
      THREE.MathUtils.lerp(keyframe1.rotation.x, keyframe2.rotation.x, alpha),
      THREE.MathUtils.lerp(keyframe1.rotation.y, keyframe2.rotation.y, alpha),
      THREE.MathUtils.lerp(keyframe1.rotation.z, keyframe2.rotation.z, alpha)
    );

    return { position, rotation };
  }
}

export { Track };
