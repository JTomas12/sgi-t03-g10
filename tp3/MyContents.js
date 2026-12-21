import * as THREE from "three";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { MyAxis } from "./MyAxis.js";
import { Balloon } from "./objects/Balloon.js";
import { OutdoorDisplay } from "./objects/OutdoorDisplay.js";
import { Track } from "./objects/Track.js";
import { PowerUp } from "./objects/PowerUp.js";
import { Park } from "./objects/Park.js";
import { MyNurbsBuilder } from "./objects/MyNurbsBuilder.js";
import { Tree } from "./objects/Tree.js";
import { ObjectSelector } from "./helpers/ObjectSelector.js";
import { Firework } from "./objects/Firework.js";
import { Obstacle } from "./objects/Obstacle.js";
import { HomeMenu } from "./objects/HomeMenu.js";

/**
 *  This class contains the contents of out application
 */
class MyContents {
  /**
       constructs the object
       @param {MyApp} app The application object
    */
  constructor(app) {
    this.app = app;
    this.axis = null;

    // Terrain
    this.terrainMesh = null;
    this.terrainMesh2 = null;
    this.terrainMesh3 = null;
    this.nurbsBuilder = new MyNurbsBuilder();

    // Ambient light
    this.ambientLightColor = 0x555555;
    this.ambientLightIntensity = 10.0;
    this.ambientLight = null;

    // Cameras
    this.firstPersonCamera = null;

    this.thirdPersonCamera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    this.competitorParkCamera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      1,
      2000
    );

    this.opponentParkCamera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      1,
      2000
    );

    this.birdsEyeCamera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      2000
    );

    this.menuCamera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    this.powerUps = [];
    this.numPowerUps = 4;

    this.obstacles = [];
    this.numObstacles = 4;

    // State variables
    this.initialState = true;
    this.initBalloons = true;
    this.competitorBalloonSelection = true;
    this.timerStarted = false;
    this.startTime = null;

    //Menu variables
    this.activeMenu = true;
    this.initFirstCamera = true;
    this.isMenuOpen = true;

    this.fireworks = [];

    // Add pause state
    this.isPaused = false;
    this.gameStarted = false;
    this.pauseStartTime = null;
    this.totalPausedTime = 0;
    this.info = {
      elapsedTime: "0:00",
      laps: 0,
      vouchers: 0,
      airLayer: 0,
      isPaused: false,
    };

    // Lap tracking
    this.competitorLaps = 0;
    this.opponentLaps = 0;
    this.totalLapsToWin = 3;
    this.lastLapCheckTimeCompetitor = 0;
    this.lastLapCheckTimeOpponent = 0;

    // Add cooldown tracking
    this.lapCooldownPeriod = 10000; // 5 seconds cooldown
    this.gameStartTimestamp = null;
  }

  /**
   * initializes the contents
   */
  init() {
    // create once
    if (this.axis === null) {
      // create and attach the axis to the scene
      this.axis = new MyAxis(this);
      this.app.scene.add(this.axis);
    }

    // Add lights to the scene
    this.ambientLight = new THREE.AmbientLight(
      this.ambientLightColor,
      this.ambientLightIntensity
    );
    this.app.scene.add(this.ambientLight);

    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    this.directionalLight.position.set(10, 200, 10);
    this.directionalLight.castShadow = true;
    this.app.scene.add(this.directionalLight);

    // Create skybox and terrain
    this.buildSkybox();
    this.buildTerrain();

    // Initialize balloons
    this.balloon1 = new Balloon("Balloon1", 1, 2, 3, 1, "./textures/world.jpg");
    this.balloon1.addToScene(this.app.scene);

    this.competitorBalloon = null;
    this.opponentBalloon = null;

    this.balloon2 = new Balloon(
      "Balloon2",
      3,
      2,
      -1,
      1,
      "./textures/camouflage.jpg"
    );
    this.balloon2.addToScene(this.app.scene);

    // Create the track
    this.track = new Track(
      [
        { x: 0, y: 0, z: 0 },
        { x: 30, y: 0, z: 20 },
        { x: 60, y: 0, z: 0 },
        { x: 80, y: 0, z: -30 },
        { x: 60, y: 0, z: -60 },
        { x: 20, y: 0, z: -70 },
        { x: -20, y: 0, z: -60 },
        { x: -40, y: 0, z: -30 },
        { x: -60, y: 0, z: 0 },
        { x: -50, y: 0, z: 20 },
        { x: -30, y: 0, z: 20 },
        { x: -20, y: 0, z: 0 },
      ],
      10,
      1,
      false,
      true,
      true,
      100
    );
    const trackObject = this.track.createTrack();
    trackObject.scale.set(1, 0.2, 1);
    this.app.scene.add(trackObject);

    // Connect balloons to track and give them vouchers
    this.balloon1.setTrack(this.track);
    this.balloon2.setTrack(this.track);

    // Add initial vouchers to both balloons
    this.balloon1.addVoucher();
    this.balloon2.addVoucher();

    // Add first-person camera
    this.firstPersonCamera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.firstPersonCamera.position.set(0, 2.5, 0);
    this.app.scene.add(this.firstPersonCamera);

    this.thirdPersonCamera.position.set(0, 5, -8);
    this.app.scene.add(this.thirdPersonCamera);

    this.birdsEyeCamera.position.set(0, 180, 0);
    this.birdsEyeCamera.lookAt(0, 0, 0);
    this.app.scene.add(this.birdsEyeCamera);

    this.competitorParkCamera.position.set(180, 15, 0);
    this.competitorParkCamera.lookAt(150, 0, 0);
    this.app.scene.add(this.competitorParkCamera);

    this.opponentParkCamera.position.set(-130, 15, 0);
    this.opponentParkCamera.lookAt(-100, 0, 0);
    this.app.scene.add(this.opponentParkCamera);

    this.menuCamera.position.set(0, 50, 80);
    this.menuCamera.lookAt(0, 40, 30);
    this.app.scene.add(this.menuCamera);

    // Modify power-up placement to use first half of track
    const powerUpSpacing = 0.5 / this.numPowerUps; // Use first half of track
    for (let i = 0; i < this.numPowerUps; i++) {
      // Get point along first half of track curve
      const t = i * powerUpSpacing;
      const point = this.track.curve.getPoint(t);

      // Add some random offset from center of track
      const tangent = this.track.curve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      const offset = (Math.random() - 0.5) * this.track.config.width * 0.6;

      point.add(normal.multiplyScalar(offset));
      point.y += 3; // Lift power-up above track

      const powerUp = new PowerUp(`PowerUp${i}`, point.x, point.y, point.z);
      powerUp.addToScene(this.app.scene);
      this.powerUps.push(powerUp);
    }

    // Modify obstacle placement to use second half of track
    const obstacleSpacing = 0.5 / this.numObstacles; // Use second half of track
    for (let i = 0; i < this.numObstacles; i++) {
      const t = 0.5 + i * obstacleSpacing; // Start from halfway point
      const point = this.track.curve.getPoint(t);

      // Add some random offset from center of track
      const tangent = this.track.curve.getTangent(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      const offset = (Math.random() - 0.5) * this.track.config.width * 0.6;

      point.add(normal.multiplyScalar(offset));
      point.y += 3; // Lift obstacle above track
      const obstacle = new Obstacle(`Obstacle${i}`, point.x, point.y, point.z);
      obstacle.addToScene(this.app.scene);
      this.obstacles.push(obstacle);
    }

    // Create outdoor display
    this.outdoorDisplay = new OutdoorDisplay(
      "GameDisplay",
      0,
      10,
      -20,
      "./textures/spritesheet.png",
      16
    );

    this.outdoorDisplay.addToScene(this.app.scene);

    this.objectSelectorMenu = new ObjectSelector(
      this.app.scene,
      this.menuCamera, // Use the menu camera for object selection
      this.app.renderer.domElement
    );

    this.homeMenu = new HomeMenu(
      "MainMenu",
      0,
      35,
      30,
      null,
      16,
      this.objectSelectorMenu
    );
    this.homeMenu.addToScene(this.app.scene);
    this.objectSelectorMenu.onObjectSelected((object) => {
      if (this.initialState && this.homeMenu.startGame) this.handleSelection(object);
    });
    window.addEventListener("keydown", (event) => {
      if (this.app.activeCamera === this.menuCamera) this.homeMenu.handleNameInput(event);
    });

    const balloonTextures = [
      "./textures/camouflage.jpg",
      "./textures/galaxy.jpg",
      "./textures/checkerboard.jpg",
      "./textures/mars.jpg",
      "./textures/world.jpg",
    ];

    this.competitorPark = new Park(
      "Competitor Park",
      150,
      0.01,
      0,
      20,
      20,
      "./textures/track.jpg"
    );
    this.competitorPark.addToScene(this.app.scene);

    for (let i = 0; i < 5; i++) {
      const randomTexture = balloonTextures[i];
      const balloon = new Balloon(
        `CompetitorBalloon${i + 1}`,
        0,
        2,
        0,
        1,
        randomTexture
      );
      this.competitorPark.addBalloon(balloon);
      balloon.addToScene(this.app.scene);
    }

    this.opponentPark = new Park(
      "Opponent Park",
      -100,
      0.01,
      0,
      20,
      20,
      "./textures/track.jpg"
    );
    this.opponentPark.addToScene(this.app.scene);

    for (let i = 0; i < 5; i++) {
      const randomTexture = balloonTextures[i];
      const balloon = new Balloon(
        `OpponentBalloon${i + 1}`,
        0,
        2,
        0,
        1,
        randomTexture
      );
      this.opponentPark.addBalloon(balloon);
      balloon.addToScene(this.app.scene);
    }

    this.tree1 = new Tree("Tree1", 10, 0, 15, 4, 0.3, 1.5, 0x6b4423, 0x1f8c3e);
    this.tree2 = new Tree("Tree2", 10, 0, -76, 4, 0.3, 1.5, 0x6b4423, 0x1f8c3e);
    this.tree3 = new Tree("Tree3", 60, 0, -68, 4, 0.3, 1.5, 0x6b4423, 0x1f8c3e);
    this.tree4 = new Tree("Tree4", -62, 0, 15, 4, 0.3, 1.5, 0x6b4423, 0x1f8c3e);
    this.tree5 = new Tree(
      "Tree5",
      -41,
      0,
      -40,
      4,
      0.3,
      1.5,
      0x6b4423,
      0x1f8c3e
    );
    this.tree1.addToScene(this.app.scene);
    this.tree2.addToScene(this.app.scene);
    this.tree3.addToScene(this.app.scene);
    this.tree4.addToScene(this.app.scene);
    this.tree5.addToScene(this.app.scene);
  }

  /**
   * updates the contents
   * this method is called from the render method of the app
   *
   */
  update() {
    const currentTime = Date.now();
    // Only update if not paused
    if (this.isPaused) {
      // Keep the pause message displayed
      this.outdoorDisplay.updateInfo({ isPaused: true });
      return;
    }

    if (this.activeMenu) this.switchToMenuCamera();
    if (this.homeMenu.startGame && this.initFirstCamera) {
      this.app.activeCamera = this.competitorParkCamera;
      this.initFirstCamera = false;
    }
    // Keep a single picking listener across frames and camera transitions.
    this.objectSelectorMenu.camera = this.app.activeCamera;

    if (this.competitorBalloon && this.opponentBalloon && this.initBalloons) {
      // Connect balloons to track and give them vouchers
      this.competitorBalloon.setTrack(this.track);
      this.opponentBalloon.setTrack(this.track);

      this.competitorBalloon.addVoucher();
      this.opponentBalloon.addVoucher();

      // Add cameras
      this.competitorBalloon.addSubObject(this.firstPersonCamera);

      this.initBalloons = false;
    }

    if (this.competitorBalloon) {
      this.competitorBalloon.update();
      // Update the first-person camera to match the balloon's direction
      const forwardDirection = new THREE.Vector3(0, 0, -1); // Default forward direction
      forwardDirection.applyQuaternion(this.competitorBalloon.quaternion); // Rotate to match balloon's orientation

      // Get the camera's world position
      const cameraWorldPosition = this.firstPersonCamera.getWorldPosition(
        new THREE.Vector3()
      );
      const lookAtTarget = new THREE.Vector3().addVectors(
        cameraWorldPosition,
        forwardDirection
      );

      // Apply transformations
      this.firstPersonCamera.updateMatrixWorld(true); // Ensure world transformations are up-to-date
      this.firstPersonCamera.lookAt(lookAtTarget); // Apply the correct look-at target

      const offset = new THREE.Vector3(0, 5, -8);
      const balloonPos = this.competitorBalloon.position.clone();
      balloonPos.add(offset);
      this.thirdPersonCamera.position.copy(balloonPos);

      this.thirdPersonCamera.lookAt(this.competitorBalloon.position);
    }

    // Update obstacles
    this.obstacles.forEach((obstacle) => {
      if (obstacle) {
        obstacle.update();
      }
    });

    // Update power-ups
    this.powerUps.forEach((powerUp) => {
      if (powerUp) {
        powerUp.update();
      }
    });

    // Handle power-up collisions
    this.powerUps.forEach((powerUp) => {
      if (
        powerUp.active &&
        this.competitorBalloon &&
        !this.competitorBalloon.isAutonomous
      ) {
        if (powerUp.checkCollision(this.competitorBalloon)) {
          powerUp.collect();
          this.competitorBalloon.addVoucher();

          this.outdoorDisplay.updateInfo({
            vouchers: this.competitorBalloon.vouchers,
            message: `Collected power-up! Vouchers: ${this.competitorBalloon.vouchers}`,
          });

          setTimeout(() => {
            powerUp.reset();
          }, 10000);
        }
      }
    });

    // Handle obstacle collisions
    this.obstacles.forEach((obstacle) => {
      if (
        obstacle.active &&
        this.competitorBalloon &&
        !this.competitorBalloon.isAutonomous
      ) {
        if (obstacle.checkCollision(this.competitorBalloon)) {
          const hasVoucher = this.competitorBalloon.useVoucher();

          if (hasVoucher) {
            this.outdoorDisplay.updateInfo({
              vouchers: this.competitorBalloon.vouchers,
              message: `Used voucher to bypass obstacle! ${this.competitorBalloon.vouchers} remaining`,
            });
            obstacle.createCollisionEffect();
          } else {
            obstacle.collect();
            this.track.applyPenalty(this.competitorBalloon, false);
            this.outdoorDisplay.updateInfo({
              message: "Hit obstacle! No vouchers available.",
            });
          }
        }
      }
    });

    // Handle balloon collision
    if (this.competitorBalloon && this.opponentBalloon) {
      if (this.competitorBalloon.checkCollision(this.opponentBalloon)) {
        console.log("Balloon collision detected!");

        // Check if competitor balloon has a voucher
        const hasVoucher = this.competitorBalloon.useVoucher();

        if (hasVoucher) {
          this.outdoorDisplay.updateInfo({
            vouchers: this.competitorBalloon.vouchers,
            message: `Used voucher to avoid balloon collision! ${this.competitorBalloon.vouchers} remaining`,
          });
        } else {
          // Apply penalty if no voucher
          this.track.applyPenalty(this.competitorBalloon, false);
          this.outdoorDisplay.updateInfo({
            message: "Balloon collision! No vouchers available.",
          });
        }
      }
    }

    // Update elapsed time
    this.updateElapsedTime();

    if (this.opponentBalloon && this.opponentBalloon.isAutonomous) {
      this.opponentBalloon.update();
    }

    if (this.competitorBalloon) {
      if (currentTime - this.lastLapCheckTimeCompetitor >= 1000) {
        // Check if 1 second has passed
        this.competitorLaps = this.checkLapCompletion(
          this.competitorBalloon,
          this.competitorLaps
        );
        this.lastLapCheckTimeCompetitor = currentTime; // Update the last check time
      }
    }

    if (this.opponentBalloon && this.opponentBalloon.isAutonomous) {
      if (currentTime - this.lastLapCheckTimeOpponent >= 1000) {
        // Check if 1 second has passed
        this.opponentLaps = this.checkLapCompletion(
          this.opponentBalloon,
          this.opponentLaps
        );
        this.lastLapCheckTimeOpponent = currentTime; // Update the last check time
      }
    }

    // Update fireworks
    const delta = this.app.clock.getDelta();
    this.fireworks.forEach((firework, index) => {
      firework.update(delta);

      if (
        firework.exploded &&
        firework.explosionVelocities.every((v) => v.y < -50)
      ) {
        this.app.scene.remove(firework.explosionParticles);
        this.fireworks.splice(index, 1);
      }
    });

    // Update the info object
    if (this.competitorBalloon) {
      this.info = {
        ...this.info,
        airLayer: this.competitorBalloon.windLayer,
        vouchers: this.competitorBalloon.vouchers,
        isPaused: this.isPaused,
      };
    }

    // Update display
    this.outdoorDisplay.updateInfo(this.info);
  }

  /**
   * Handles user input for controlling the competitor balloon.
   * - Space bar toggles the pause state.
   * - "w" key elevates the balloon upward.
   * - "s" key lowers the balloon.
   * - "Escape" resets the game.
   * Starts the game and the opponent balloon's autonomous movement on the first interaction.
   *
   * @param {KeyboardEvent} event - The keypress event triggered by user input.
   */
  controlBalloon(event) {
    if (!this.competitorBalloon) return;

    // Handle pause with space bar
    if (event.key === " " && this.gameStarted) {
      this.isPaused = !this.isPaused;

      if (this.isPaused) {
        // Pause everything
        if (this.opponentBalloon) {
          this.opponentBalloon.pause();
        }
        this.competitorBalloon.pause();

        // Store pause start time
        this.pauseStartTime = Date.now();
      } else {
        // Resume everything
        if (this.opponentBalloon) {
          this.opponentBalloon.resume();
        }
        this.competitorBalloon.resume();

        // Update total paused time
        this.totalPausedTime += Date.now() - this.pauseStartTime;
      }

      // Update display
      this.outdoorDisplay.updateInfo({ isPaused: this.isPaused });
      return;
    }

    // Only process other inputs if not paused
    if (!this.isPaused) {
      if (event.key === "Escape") {
        this.restartGame();
        return;
      }

      if (event.key === "w") {
        this.competitorBalloon.elevate("up");
        // Start the game and autonomous balloon on first movement
        if (!this.gameStarted) {
          this.gameStarted = true;
          this.timerStarted = true;
          this.startTime = Date.now();

          // Start autonomous balloon movement
          if (this.opponentBalloon) {
            const keyframes = this.track.generateKeyframes(50);
            this.opponentBalloon.setKeyframes(keyframes);
          }
        }
      }
      if (event.key === "s") {
        this.competitorBalloon.elevate("down");
      }

      this.info.airLayer = this.competitorBalloon.windLayer;
      this.outdoorDisplay.updateInfo(this.info);
    }
  }

  /**
   * Toggles the paused state of the game.
   * When the game is paused, the display is cleared and a "GAME PAUSED" message is shown.
   * When unpaused, the total paused time is calculated and normal display is restored.
   * If the menu is open when unpausing, it is closed.
   */
  togglePause() {
    if (!this.gameStarted) return;

    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.pauseStartTime = Date.now();
      // Clear the display and show PAUSED
      this.outdoorDisplay.textContainer.clear();
      this.outdoorDisplay.renderText("GAME PAUSED", -4, 0);
    } else {
      // Calculate total paused time
      this.totalPausedTime += Date.now() - this.pauseStartTime;
      this.pauseStartTime = null;
      // Restore normal display
      this.outdoorDisplay.updateInfo(this.info);
      if (this.isMenuOpen) {
        this.toggleMenu(); // Close the menu if open
      }
    }
  }

  /**
   * Resets the game state to its initial configuration.
   * - Resets all game variables, including pause state, timers, laps, and initial states.
   * - Re-initializes balloons, power-ups, obstacles, and display settings.
   * - Ensures the menu camera is active and resets the menu to its default state.
   */
  restartGame() {
    // Reset game state
    this.isPaused = false;
    this.timerStarted = false;
    this.startTime = null;
    this.gameStarted = false;
    this.totalPausedTime = 0;
    this.pauseStartTime = null;
    this.competitorLaps = 0;
    this.opponentLaps = 0;
    this.initialState = true;
    this.initBalloons = true;
    this.competitorBalloonSelection = true;
    this.initFirstCamera = true;

    this.balloon1 = new Balloon("Balloon1", 1, 2, 3, 1, "./textures/world.jpg");
    this.balloon1.addToScene(this.app.scene);

    this.balloon2 = new Balloon(
      "Balloon2",
      3,
      2,
      -1,
      1,
      "./textures/camouflage.jpg"
    );
    this.balloon2.addToScene(this.app.scene);

    // Reset competitor balloon
    this.competitorBalloon.removeFromScene(this.app.scene);
    this.competitorBalloon = null;

    // Reset opponent balloon
    this.opponentBalloon.removeFromScene(this.app.scene);
    this.opponentBalloon = null;

    // Reset power-ups and obstacles
    this.powerUps.forEach((powerUp) => powerUp.reset());
    this.obstacles.forEach((obstacle) => obstacle.reset());

    // Reset display
    this.outdoorDisplay.textContainer.clear();
    this.outdoorDisplay.updateInfo({
      elapsedTime: "0:00",
      vouchers: 1,
      airLayer: 0,
      message: "Game Reset",
    });

    this.gameStartTimestamp = null;
    this.app.activeCamera = this.menuCamera;
    this.homeMenu.resetMenu();
  }

  /**
   * Builds and applies a skybox using an HDR texture.
   */
  buildSkybox() {
    const loader = new RGBELoader();
    loader.load("./textures/skybox.hdr", (hdrTexture) => {
      hdrTexture.mapping = THREE.EquirectangularReflectionMapping; // Ensure proper mapping
      this.app.scene.background = hdrTexture; // Set as background
      this.app.scene.environment = hdrTexture; // Use for reflections if needed
    });
  }

  /**
   * Builds the terrain using MyNurbsBuilder and adds it to the scene.
   */
  buildTerrain() {
    // Number of control points in U and V directions
    const numPointsU = 10; // Number of rows
    const numPointsV = 10; // Number of columns
    const terrainSize = 1500; // Size of the terrain
    const maxHeight = 100; // Maximum height of the hills

    // Generate control points grid with procedural hills
    const controlPoints2 = [
      [
        [-750, -30, -750, 1],
        [-750, -30, -583.3333333333334, 1],
        [-750, -30, -416.6666666666667, 1],
        [-750, -30, -250.00000000000003, 1],
        [-750, -30, -83.33333333333337, 1],
        [-750, -30, 83.33333333333337, 1],
        [-750, -30, 249.99999999999994, 1],
        [-750, -30, 416.6666666666667, 1],
        [-750, -30, 583.3333333333333, 1],
        [-750, -30, 750, 1],
      ],
      [
        [-583.3333333333334, -30, -750, 1],
        [-583.3333333333334, -30, -583.3333333333334, 1],
        [-583.3333333333334, -30, -416.6666666666667, 1],
        [-583.3333333333334, -30, -250.00000000000003, 1],
        [-583.3333333333334, -30, -83.33333333333337, 1],
        [-583.3333333333334, -30, 83.33333333333337, 1],
        [-583.3333333333334, -30, 249.99999999999994, 1],
        [-583.3333333333334, -30, 416.6666666666667, 1],
        [-583.3333333333334, -30, 583.3333333333333, 1],
        [-583.3333333333334, -30, 750, 1],
      ],
      [
        [-416.6666666666667, -30, -750, 1],
        [-416.6666666666667, -30, -583.3333333333334, 1],
        [-416.6666666666667, -30, -416.6666666666667, 1],
        [-416.6666666666667, -30, -250.00000000000003, 1],
        [-416.6666666666667, -30, -83.33333333333337, 1],
        [-416.6666666666667, -30, 83.33333333333337, 1],
        [-416.6666666666667, -30, 249.99999999999994, 1],
        [-416.6666666666667, -30, 416.6666666666667, 1],
        [-416.6666666666667, -30, 583.3333333333333, 1],
        [-416.6666666666667, -30, 750, 1],
      ],
      [
        [-250.00000000000003, -30, -750, 1],
        [-250.00000000000003, -30, -583.3333333333334, 1],
        [-250.00000000000003, -30, -416.6666666666667, 1],
        [-250.00000000000003, -30, -250.00000000000003, 1],
        [-250.00000000000003, -30, -83.33333333333337, 1],
        [-250.00000000000003, -30, 83.33333333333337, 1],
        [-250.00000000000003, -30, 249.99999999999994, 1],
        [-250.00000000000003, -30, 416.6666666666667, 1],
        [-250.00000000000003, -30, 583.3333333333333, 1],
        [-250.00000000000003, -30, 750, 1],
      ],
      [
        [-83.33333333333337, -30, -750, 1],
        [-83.33333333333337, -30, -583.3333333333334, 1],
        [-83.33333333333337, -30, -416.6666666666667, 1],
        [-83.33333333333337, -30, -250.00000000000003, 1],
        [-83.33333333333337, -30, -83.33333333333337, 1],
        [-83.33333333333337, -30, 83.33333333333337, 1],
        [-83.33333333333337, -30, 249.99999999999994, 1],
        [-83.33333333333337, -30, 416.6666666666667, 1],
        [-83.33333333333337, -30, 583.3333333333333, 1],
        [-83.33333333333337, -30, 750, 1],
      ],
      [
        [83.33333333333337, -30, -750, 1],
        [83.33333333333337, -30, -583.3333333333334, 1],
        [83.33333333333337, -30, -416.6666666666667, 1],
        [83.33333333333337, -30, -250.00000000000003, 1],
        [83.33333333333337, -30, -83.33333333333337, 1],
        [83.33333333333337, -30, 83.33333333333337, 1],
        [83.33333333333337, -30, 249.99999999999994, 1],
        [83.33333333333337, -30, 416.6666666666667, 1],
        [83.33333333333337, -30, 583.3333333333333, 1],
        [83.33333333333337, -30, 750, 1],
      ],
      [
        [249.99999999999994, -30, -750, 1],
        [249.99999999999994, -30, -583.3333333333334, 1],
        [249.99999999999994, -30, -416.6666666666667, 1],
        [249.99999999999994, -30, -250.00000000000003, 1],
        [249.99999999999994, -30, -83.33333333333337, 1],
        [249.99999999999994, -30, 83.33333333333337, 1],
        [249.99999999999994, -30, 249.99999999999994, 1],
        [249.99999999999994, -30, 416.6666666666667, 1],
        [249.99999999999994, -30, 583.3333333333333, 1],
        [249.99999999999994, -30, 750, 1],
      ],
      [
        [416.6666666666667, -30, -750, 1],
        [416.6666666666667, -30, -583.3333333333334, 1],
        [416.6666666666667, -30, -416.6666666666667, 1],
        [416.6666666666667, -30, -250.00000000000003, 1],
        [416.6666666666667, -30, -83.33333333333337, 1],
        [416.6666666666667, -30, 83.33333333333337, 1],
        [416.6666666666667, -30, 249.99999999999994, 1],
        [416.6666666666667, -30, 416.6666666666667, 1],
        [416.6666666666667, -30, 583.3333333333333, 1],
        [416.6666666666667, -30, 750, 1],
      ],
      [
        [583.3333333333333, -30, -750, 1],
        [583.3333333333333, -30, -583.3333333333334, 1],
        [583.3333333333333, -30, -416.6666666666667, 1],
        [583.3333333333333, -30, -250.00000000000003, 1],
        [583.3333333333333, -30, -83.33333333333337, 1],
        [583.3333333333333, -30, 83.33333333333337, 1],
        [583.3333333333333, -30, 249.99999999999994, 1],
        [583.3333333333333, -30, 416.6666666666667, 1],
        [583.3333333333333, -30, 583.3333333333333, 1],
        [583.3333333333333, -30, 750, 1],
      ],
      [
        [750, -30, -750, 1],
        [750, -30, -583.3333333333334, 1],
        [750, -30, -416.6666666666667, 1],
        [750, -30, -250.00000000000003, 1],
        [750, -30, -83.33333333333337, 1],
        [750, -30, 83.33333333333337, 1],
        [750, -30, 249.99999999999994, 1],
        [750, -30, 416.6666666666667, 1],
        [750, -30, 583.3333333333333, 1],
        [750, -30, 750, 1],
      ],
    ];
    const controlPoints = [
      [
        [-50, 0, -50, 1],
        [-25, 0, -50, 1],
        [0, 0, -50, 1],
        [25, 0, -50, 1],
        [50, 0, -50, 1],
      ],
      [
        [-50, 0, -50, 1],
        [-25, 0, -50, 1],
        [0, 0, -50, 1],
        [25, 0, -50, 1],
        [50, 0, -50, 1],
      ],
      [
        [-50, 0, 0, 1],
        [-25, 0, 0, 1],
        [0, 150, 0, 1],
        [25, 0, 0, 1],
        [50, 0, 0, 1],
      ],
      [
        [-50, 0, 50, 1],
        [-25, 0, 50, 1],
        [0, 0, 50, 1],
        [25, 0, 50, 1],
        [50, 0, 50, 1],
      ],
      [
        [-50, 0, 50, 1],
        [-25, 0, 50, 1],
        [0, 0, 50, 1],
        [25, 0, 50, 1],
        [50, 0, 50, 1],
      ],
    ];

    const controlPoints3 = [
      [
        [-25, 0, -25, 1],
        [-12.5, 0, -25, 1],
        [0, 0, -25, 1],
        [12.5, 0, -25, 1],
        [25, 0, -25, 1],
      ],
      [
        [-25, 0, -25, 1],
        [-12.5, 0, -25, 1],
        [0, 0, -25, 1],
        [12.5, 0, -25, 1],
        [25, 0, -25, 1],
      ],
      [
        [-25, 0, 0, 1],
        [-12.5, 0, 0, 1],
        [0, 280, 0, 1],
        [12.5, 0, 0, 1],
        [25, 0, 0, 1],
      ],
      [
        [-25, 0, 25, 1],
        [-12.5, 0, 25, 1],
        [0, 0, 25, 1],
        [12.5, 0, 25, 1],
        [25, 0, 25, 1],
      ],
      [
        [-25, 0, 25, 1],
        [-12.5, 0, 25, 1],
        [0, 0, 25, 1],
        [12.5, 0, 25, 1],
        [25, 0, 25, 1],
      ],
    ];
    // Build the NURBS surface
    const degreeU = 3; // Degree in the U direction
    const degreeV = 3; // Degree in the V direction
    const samplesU = 50; // Resolution in U direction
    const samplesV = 50; // Resolution in V direction

    const terrainGeometry = this.nurbsBuilder.build(
      controlPoints,
      degreeU,
      degreeV,
      samplesU,
      samplesV
    );

    const terrainGeometry2 = this.nurbsBuilder.build(
      controlPoints2,
      degreeU,
      degreeV,
      samplesU,
      samplesV
    );

    const terrainGeometry3 = this.nurbsBuilder.build(
      controlPoints3,
      degreeU,
      degreeV,
      samplesU,
      samplesV
    );

    // Load a grass texture
    const textureLoader = new THREE.TextureLoader();
    const grassTexture = textureLoader.load("./textures/grass.jpg");
    grassTexture.wrapS = THREE.RepeatWrapping;
    grassTexture.wrapT = THREE.RepeatWrapping;
    grassTexture.repeat.set(5, 5); // Reduced repeat
    grassTexture.anisotropy = this.app.renderer.capabilities.getMaxAnisotropy();

    // Create a material for the terrain
    const material = new THREE.MeshStandardMaterial({
      map: grassTexture, // Grass texture
      color: new THREE.Color(0x71822b),
      roughness: 1, // Natural surface
      metalness: 0, // Non-metallic
    });

    // Create the terrain mesh
    const terrainMesh = new THREE.Mesh(terrainGeometry, material);
    const terrainMesh2 = new THREE.Mesh(terrainGeometry2, material);
    const terrainMesh3 = new THREE.Mesh(terrainGeometry3, material);

    terrainMesh.position.set(150, 0, -150);
    terrainMesh.receiveShadow = true; // Enable shadows

    // Add the terrain to the scene
    this.app.scene.add(terrainMesh);

    terrainMesh3.position.set(-100, 0, 150);
    terrainMesh3.receiveShadow = true; // Enable shadows

    // Add the terrain to the scene
    this.app.scene.add(terrainMesh3);

    this.terrainMesh3 = terrainMesh3;

    this.terrainMesh = terrainMesh; // Store for future reference

    terrainMesh2.position.set(500, -30, -500);
    terrainMesh2.rotation.x = -Math.PI; // Rotate to lay flat
    terrainMesh2.receiveShadow = true; // Enable shadows

    // Add the terrain to the scene
    this.app.scene.add(terrainMesh2);

    this.terrainMesh2 = terrainMesh2;
  }

  /**
   * Handle object selection
   * @param {THREE.Object3D} object - The selected object
   */
  handleSelection(object) {
    const parent = object.parent?.parent?.parent; // Traverse up the parent hierarchy to find the main balloon container

    if (!parent) {
      return;
    }

    const selectedCompetitorBalloon = this.competitorPark.balloons.find(
      (balloon) => balloon.name === parent.name
    ); // Attempt to find the selected balloon in the competitor park
    const selectedOpponentBalloon = this.opponentPark.balloons.find(
      (balloon) => balloon.name === parent.name
    ); // Attempt to find the selected balloon in the opponent park

    // Handle competitor balloon selection
    if (selectedCompetitorBalloon && !this.competitorBalloon) {
      this.competitorBalloon = selectedCompetitorBalloon;
      this.homeMenu.selectedBalloon = selectedCompetitorBalloon.name;

      const opponentBalloonName = selectedCompetitorBalloon.name.replace(
        "Competitor",
        "Opponent"
      );
      const correspondingOpponentBalloon = this.opponentPark.balloons.find(
        (balloon) => balloon.name === opponentBalloonName
      );

      if (correspondingOpponentBalloon) {
        this.opponentPark.removeBalloon(correspondingOpponentBalloon);
        correspondingOpponentBalloon.removeFromScene(this.app.scene);
      }

      this.app.activeCamera = this.app.cameras["Perspective"];
    } // Handle opponent balloon selection
    else if (selectedOpponentBalloon && !this.opponentBalloon) {
      this.opponentBalloon = selectedOpponentBalloon;
      this.homeMenu.selectedOpponentBalloon = selectedOpponentBalloon.name;
      const opponentPosition = this.balloon1 ? "A" : "B";
      const position = this.track.getStartingPosition(opponentPosition);
      this.opponentBalloon.updatePosition(position.x, position.y, position.z);

      // Ensure track is set immediately
      this.opponentBalloon.setTrack(this.track);

      if (this.balloon1) {
        this.balloon1.removeFromScene(this.app.scene);
      } else {
        this.balloon2.removeFromScene(this.app.scene);
      }

      // Remove the immediate keyframe setup - it will be set when game starts
      this.opponentBalloon.isAutonomous = false;

      this.app.activeCamera = this.app.cameras["Perspective"];
      this.initialState = false;
    }

    // Handles balloon positioning
    if (
      (parent.name === "Balloon1" || parent.name === "Balloon2") &&
      this.competitorBalloon &&
      this.competitorBalloonSelection
    ) {
      const chosenPosition = parent.name === "Balloon1" ? "A" : "B";
      const position = this.track.getStartingPosition(chosenPosition);
      this.competitorBalloon.updatePosition(position.x, position.y, position.z);

      if (parent.name === "Balloon1") {
        this.balloon1.removeFromScene(this.app.scene);
        this.balloon1 = null;
      } else {
        this.balloon2.removeFromScene(this.app.scene);
        this.balloon2 = null;
      }

      setTimeout(() => {
        this.app.activeCamera = this.opponentParkCamera;
      }, 1000);
      this.competitorBalloonSelection = false;
    }
    this.homeMenu.updateMenu();
  }

  /**
   * Trigger fireworks
   */
  triggerFirework() {
    const color = new THREE.Color(Math.random(), Math.random(), Math.random());
    const firework = new Firework(
      this.app.scene,
      "Fireworks",
      Math.random() * 20 - 10,
      5,
      Math.random() * 20 - 10,
      color
    );
    this.fireworks.push(firework);
  }

  /**
   * Updates the elapsed time in the game.
   *
   * This method calculates the elapsed time since the timer started, accounting for any
   * pauses during gameplay. It formats the time as minutes and seconds, updates the
   * relevant display information, and ensures that time is not updated when the game is paused.
   */
  updateElapsedTime() {
    if (!this.timerStarted || !this.gameStarted) return;

    // Don't update time if paused
    if (this.isPaused) return;

    const currentTime = Date.now();
    const elapsedTimeMs = currentTime - this.startTime - this.totalPausedTime;
    const minutes = Math.floor(elapsedTimeMs / 60000);
    const seconds = Math.floor((elapsedTimeMs % 60000) / 1000);

    const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

    this.info.elapsedTime = formattedTime;
    this.outdoorDisplay.updateInfo(this.info);
  }

  /**
   * Switches the active camera to the menu camera.
   */
  switchToMenuCamera() {
    this.app.activeCamera = this.menuCamera;
    this.activeMenu = false;


  }

  /**
   * Toggles the state of the game's menu between open and closed.
   */
  toggleMenu() {
    if (!this.isPaused) {
      console.log("Cannot open the menu while the game is running.");
      return;
    }

    this.isMenuOpen = !this.isMenuOpen;

    if (this.isMenuOpen) {
      this.app.activeCamera = this.menuCamera;
    } else {
      this.app.activeCamera = this.app.cameras["Perspective"];
    }
  }

  /**
   * Checks if a balloon has completed a lap and updates the lap count accordingly.
   *
   * This method monitors the balloon's position to determine if it has crossed the
   * starting point within a specified distance threshold. It accounts for a cooldown
   * period after the game starts, during which laps are not counted. If the lap
   * completion conditions are met, the lap count is incremented, the display is updated,
   * and the win condition is checked.
   *
   * @param {Object} balloon - The balloon object to check for lap completion.
   * @param {number} lapsCount - The current lap count for the balloon.
   * @returns {number} - The updated lap count for the balloon.
   */
  checkLapCompletion(balloon, lapsCount) {
    // Don't check for laps during cooldown period
    if (this.gameStartTimestamp === null && this.gameStarted) {
      this.gameStartTimestamp = Date.now();
      return lapsCount;
    }

    // If we're still in the cooldown period, return current lap count
    if (
      this.gameStartTimestamp &&
      Date.now() - this.gameStartTimestamp < this.lapCooldownPeriod
    ) {
      return lapsCount;
    }

    const balloonPosition = balloon.getPosition();

    const distanceToStart = balloonPosition.distanceTo(
      new THREE.Vector3(-4, 2, 2)
    );

    if (distanceToStart < 5) {
      lapsCount += 1;

      // Update display
      if (balloon.name === this.opponentBalloon.name) {
        this.info.laps = lapsCount;
        this.outdoorDisplay.updateInfo(this.info);
      }
      // Check for win condition
      if (lapsCount >= this.totalLapsToWin) {
        this.declareWinner(balloon);
        setTimeout(() => {
          this.restartGame();
        }, 10000);
      }
    }

    return lapsCount;
  }

  /**
   * Declares the winner of the game and triggers the end-game sequence.
   *
   * @param {Object} balloon - The balloon object of the winner.
   */
  declareWinner(balloon) {
    this.isPaused = true;
    const winnerName =
      balloon.name === this.competitorBalloon.name
        ? this.homeMenu.playerName
        : "Opponent";

    const totalTimeMs = Date.now() - this.startTime - this.totalPausedTime;
    const minutes = Math.floor(totalTimeMs / 60000);
    const seconds = Math.floor((totalTimeMs % 60000) / 1000);
    const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

    for (let i = 0; i < 10; i++) {
      this.triggerFirework();
    }

    this.triggerFireworkAnimation();

    this.homeMenu.showWinnerDetails(winnerName, formattedTime);
    this.activeMenu = true;
    this.switchToMenuCamera();
  }

  /**
   * Manages the animation loop for fireworks, updating their state and removing
   * them from the scene once their explosion animation is complete.
   */
  triggerFireworkAnimation() {
    const animationLoop = () => {
      const delta = this.app.clock.getDelta();
      this.fireworks.forEach((firework, index) => {
        firework.update(delta);

        if (
          firework.exploded &&
          firework.explosionVelocities.every((v) => v.y < -50)
        ) {
          this.app.scene.remove(firework.explosionParticles);
          this.fireworks.splice(index, 1);
        }
      });

      if (this.fireworks.length > 0) {
        requestAnimationFrame(animationLoop);
      }
    };

    animationLoop();
  }
}

export { MyContents };
