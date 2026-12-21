import * as THREE from "three";
import { MyAxis } from "./MyAxis.js";
import { Table } from "./objects/Table.js";
import { Plate } from "./objects/Plate.js";
import { Cake } from "./objects/Cake.js";
import { Rug } from "./objects/Rug.js";
import { Candle } from "./objects/Candle.js";
import { SpotlightObject } from "./objects/SpotlightObject.js";
import { Painting } from "./objects/Painting.js";
import { Window } from "./objects/Window.js";
import { Board } from "./objects/Board.js";
import { Chair } from "./objects/Chair.js";
import { Spring } from "./objects/Spring.js";
import { Flower } from "./objects/Flower.js";
import { Jar } from "./objects/Jar.js";
import { Newspaper } from "./objects/Newspaper.js";
import { Bookshelf } from "./objects/Bookshelf.js";
import { Mirror } from "./objects/Mirror.js";
import { Reflector } from "./objects/Reflector.js";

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

    // box related attributes
    this.boxMesh = null;
    this.circleMesh = null;
    this.sphereMesh = null;
    this.halfsphereMesh = null;
    this.cylinderMesh = null;
    this.boxMeshSize = 1.0;
    this.boxEnabled = false;
    this.lastBoxEnabled = null;
    this.boxDisplacement = new THREE.Vector3(0, 20, 0);

    this.chair = null;
    this.chair2 = null;
    this.cake = null;
    this.spotLightHelperEnabled = true;
    this.mirror = null;

    // Objects visibility
    this.cakeVisible = true;
    this.plateVisible = true;
    this.candleVisible = true;
    this.springVisible = true;
    this.tableVisible = true;
    this.rugVisible = true;
    this.spotlightVisible = true;

    // Ambient light
    this.ambientLightColor = 0x555555;
    this.ambientLightIntensity = 1.0;
    this.ambientLight = null;

    this.initSpotLight();

    // plane related attributes
    this.diffusePlaneColor = "#00ffff";
    this.specularPlaneColor = "#777777";
    this.planeShininess = 30;
    this.planeMaterial = new THREE.MeshPhongMaterial({
      color: this.diffusePlaneColor,
      specular: this.specularPlaneColor,
      emissive: "#000000",
      shininess: this.planeShininess,
    });
  }

  /**
   * builds the box mesh with material assigned
   */
  buildBox() {
    let boxMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000",
      emissive: "#000000",
      shininess: 90,
    });

    // Create a Cube Mesh with basic material
    let box = new THREE.BoxGeometry(
      this.boxMeshSize,
      this.boxMeshSize,
      this.boxMeshSize
    );
    this.boxMesh = new THREE.Mesh(box, boxMaterial);
    this.boxMesh.rotation.x = -Math.PI / 2;
    this.boxMesh.position.y = this.boxDisplacement.y;
    this.boxMesh.castShadow = true;
    this.boxMesh.receiveShadow = true;
  }

  /*   buildCircle() {
    let circleMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000",
      emissive: "#000000",
      shininess: 90,
    });

    let circle = new THREE.CircleGeometry(this.boxMeshSize, 32);
    this.circleMesh = new THREE.Mesh(circle, circleMaterial);
    this.circleMesh.rotation.x = -Math.PI / 2;
    this.circleMesh.position.y = 3;
    this.circleMesh.castShadow = true;
    this.circleMesh.receiveShadow = true;
  } */

  /*   buildSphere() {
    let sphereMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000",
      emissive: "#000000",
      shininess: 90,
    });

    let sphere = new THREE.SphereGeometry(this.boxMeshSize, 32, 32);
    this.sphereMesh = new THREE.Mesh(sphere, sphereMaterial);
    this.sphereMesh.rotation.x = -Math.PI / 2;
    this.sphereMesh.position.y = 5;
    this.sphereMesh.castShadow = true;
    this.sphereMesh.receiveShadow = true;
  } */

  /*   buildHalfSphere() {
    let halfsphereMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000",
      emissive: "#000000",
      shininess: 90,
    });

    let halfsphere = new THREE.SphereGeometry(
      this.boxMeshSize,
      32,
      32,
      0,
      Math.PI
    );
    this.halfsphereMesh = new THREE.Mesh(halfsphere, halfsphereMaterial);
    this.halfsphereMesh.rotation.x = -Math.PI;
    this.halfsphereMesh.position.y = 5;
    this.halfsphereMesh.position.z = 5;
    this.halfsphereMesh.castShadow = true;
    this.halfsphereMesh.receiveShadow = true;
  }

  buildCylinder() {
    let cylinderMaterial = new THREE.MeshPhongMaterial({
      color: "#ffff77",
      specular: "#000000",
      emissive: "#000000",
      shininess: 90,
    });

    let cylinder = new THREE.CylinderGeometry(
      this.boxMeshSize,
      this.boxMeshSize,
      5,
      32
    );
    this.cylinderMesh = new THREE.Mesh(cylinder, cylinderMaterial);
    this.cylinderMesh.rotation.x = -Math.PI / 2;
    this.cylinderMesh.position.y = 2;
    this.cylinderMesh.position.z = 5;
    this.cylinderMesh.castShadow = true;
    this.cylinderMesh.receiveShadow = true;
  } */

  /**
   * Toggles the visibility of the spotlight helper
   *
   */
  toggleSpotlightHelper() {
    this.spotLightHelper.visible = this.spotLightHelperEnabled;
  }

  initSpotLight() {
    // SpotLight configuration
    this.spotLight = new THREE.SpotLight(0xffffff, 15, 8, 0.61, 0, 0);
    this.spotLight.position.set(-4.3, 3.5, 0);
    this.spotLight.target.position.set(1, 0, 0.1);

    this.spotLight.castShadow = true;
    this.spotLight.shadow.mapSize.width = 4096;
    this.spotLight.shadow.mapSize.height = 4096;
    this.spotLight.shadow.camera.near = 0.5;
    this.spotLight.shadow.camera.far = 10;
    this.spotLight.shadow.camera.fov = 30;

    this.ambientLight = new THREE.AmbientLight(0x555555);

    // Point light above scene
    this.pointLight = new THREE.PointLight(0xffffff, 500, 0);
    this.pointLight.position.set(0, 20, 0);
    this.pointLight.castShadow = true;
    this.pointLight.shadow.mapSize.width = 2048;
    this.pointLight.shadow.mapSize.height = 2048;

    this.app.scene.add(this.spotLight);
    this.app.scene.add(this.spotLight.target);

    // Add a helper to visualize the spot light
    this.spotLightHelper = new THREE.SpotLightHelper(this.spotLight);
    this.app.scene.add(this.spotLightHelper);
    this.app.scene.add(this.ambientLight);
    this.app.scene.add(this.pointLight);
    // Set visibility based on the toggle
    this.toggleSpotlightHelper();
  }

  createWalls() {
    const textureLoader = new THREE.TextureLoader();
    const wallTexture = textureLoader.load("./textures/wood_wall.jpeg");
    wallTexture.wrapS = THREE.RepeatWrapping;
    wallTexture.wrapT = THREE.RepeatWrapping;

    // Adjust the texture repeat based on wall dimensions
    let wallTextureRepeatU = 2; // Adjust this value for desired horizontal tiling
    let wallTextureRepeatV = 1; // Adjust this value for desired vertical tiling
    wallTexture.repeat.set(wallTextureRepeatU, wallTextureRepeatV);

    // Create a gradient texture for edge darkening
    const gradientCanvas = document.createElement("canvas");
    const ctx = gradientCanvas.getContext("2d");
    gradientCanvas.width = 256;
    gradientCanvas.height = 256;

    // Create a radial gradient with much darker edges
    const gradient = ctx.createRadialGradient(
      128,
      128,
      0, // Inner circle center (x, y) and radius
      128,
      128,
      180 // Outer circle center (x, y) and radius
    );

    gradient.addColorStop(0, "white"); // Center is bright
    gradient.addColorStop(0.5, "#202020"); // Start darkening a bit later
    gradient.addColorStop(0.8, "#000000"); // Deep black
    gradient.addColorStop(1, "#000000"); // Complete black at edges

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);

    const gradientTexture = new THREE.CanvasTexture(gradientCanvas);
    gradientTexture.wrapS = gradientTexture.wrapT = THREE.RepeatWrapping;

    /// Create left-side gradient texture
    const leftGradientCanvas = document.createElement("canvas");
    const leftCtx = leftGradientCanvas.getContext("2d");
    leftGradientCanvas.width = 256;
    leftGradientCanvas.height = 256;

    const leftGradient = leftCtx.createLinearGradient(0, 0, 256, 0);
    leftGradient.addColorStop(0, "#000000"); // Left edge is black
    leftGradient.addColorStop(0.3, "#202020"); // Fade to dark gray
    leftGradient.addColorStop(1, "white"); // Right side is white

    leftCtx.fillStyle = leftGradient;
    leftCtx.fillRect(0, 0, 256, 256);

    const leftGradientTexture = new THREE.CanvasTexture(leftGradientCanvas);
    leftGradientTexture.wrapS = leftGradientTexture.wrapT =
      THREE.RepeatWrapping;

    // Create right-side gradient texture
    const rightGradientCanvas = document.createElement("canvas");
    const rightCtx = rightGradientCanvas.getContext("2d");
    rightGradientCanvas.width = 256;
    rightGradientCanvas.height = 256;

    const rightGradient = rightCtx.createLinearGradient(0, 0, 256, 0);
    rightGradient.addColorStop(0, "white"); // Left side is white
    rightGradient.addColorStop(0.7, "#202020"); // Fade to dark gray
    rightGradient.addColorStop(1, "#000000"); // Right edge is black

    rightCtx.fillStyle = rightGradient;
    rightCtx.fillRect(0, 0, 256, 256);

    const rightGradientTexture = new THREE.CanvasTexture(rightGradientCanvas);
    rightGradientTexture.wrapS = rightGradientTexture.wrapT =
      THREE.RepeatWrapping;

    // Create three materials
    const wallMaterialWithGradient = new THREE.MeshStandardMaterial({
      map: wallTexture,
      aoMap: gradientTexture,
      aoMapIntensity: 3.5,
      roughness: 0.8,
      metalness: 0.2,
    });

    const wallMaterialLeftGradient = new THREE.MeshStandardMaterial({
      map: wallTexture,
      aoMap: leftGradientTexture,
      aoMapIntensity: 3.5,
      roughness: 0.8,
      metalness: 0.2,
    });

    const wallMaterialRightGradient = new THREE.MeshStandardMaterial({
      map: wallTexture,
      aoMap: rightGradientTexture,
      aoMapIntensity: 3.5,
      roughness: 0.8,
      metalness: 0.2,
    });

    const wallMaterialBasic = new THREE.MeshStandardMaterial({
      map: wallTexture,
      roughness: 0.8,
      metalness: 0.2,
    });

    const wallGeometry = new THREE.PlaneGeometry(20, 8);
    const wallWithWindowHorizontal = new THREE.PlaneGeometry(3.2, 2.8);
    const wallWithWindowVertical = new THREE.PlaneGeometry(8.4, 8);

    // Define the walls array with their positions and properties
    const walls = [
      {
        position: [0, 1.4, -10],
        rotation: [0, 0, 0],
        hasWindow: true,
        isHorizontal: true,
        isLeft: true,
      },
      {
        position: [0, 6.6, -10],
        rotation: [0, 0, 0],
        hasWindow: true,
        isHorizontal: true,
        isLeft: true,
      },
      {
        position: [-5.8, 4, -10],
        rotation: [0, 0, 0],
        hasWindow: true,
        isHorizontal: false,
        isLeft: true,
      },
      {
        position: [5.8, 4, -10],
        rotation: [0, 0, 0],
        hasWindow: true,
        isHorizontal: false,
        isLeft: false,
      },
      {
        position: [0, 4, 10],
        rotation: [0, Math.PI, 0],
        hasWindow: false,
        isHorizontal: false,
        isLeft: true,
      },
      {
        position: [-10, 4, 0],
        rotation: [0, Math.PI / 2, 0],
        hasWindow: false,
        isHorizontal: false,
        isLeft: true,
      },
      {
        position: [10, 4, 0],
        rotation: [0, -Math.PI / 2, 0],
        hasWindow: false,
        isHorizontal: false,
        isLeft: true,
      },
    ];

    walls.forEach(({ position, rotation, hasWindow, isHorizontal, isLeft }) => {
      let wall;
      // Choose the appropriate geometry and material
      if (hasWindow && isHorizontal) {
        wall = new THREE.Mesh(wallWithWindowHorizontal, wallMaterialBasic);
      } else if (hasWindow && !isHorizontal) {
        if (isLeft) {
          wall = new THREE.Mesh(
            wallWithWindowVertical,
            wallMaterialLeftGradient
          );
        } else {
          wall = new THREE.Mesh(
            wallWithWindowVertical,
            wallMaterialRightGradient
          );
        }
      } else {
        wall = new THREE.Mesh(wallGeometry, wallMaterialWithGradient);
      }

      // Only add UV2 coordinates if using the gradient material
      if (hasWindow && isHorizontal) {
        wall.geometry.setAttribute(
          "uv2",
          new THREE.BufferAttribute(wall.geometry.attributes.uv.array, 2)
        );
      }

      wall.position.set(...position);
      wall.rotation.set(...rotation);
      wall.receiveShadow = true;
      this.app.scene.add(wall);
    });
  }

  /**
   * initializes the contents
   */
  init() {
    // create once
    /* if (this.axis === null) {
      // create and attach the axis to the scene
      this.axis = new MyAxis(this);
      this.app.scene.add(this.axis);
    } */

    // add a point light on top of the model
    const pointLight = new THREE.PointLight(0xffffff, 500, 0);
    pointLight.position.set(0, 15, 0);
    this.app.scene.add(pointLight);

    // add a point light helper for the previous point light
    const sphereSize = 0.5;
    const pointLightHelper = new THREE.PointLightHelper(pointLight, sphereSize);
    this.app.scene.add(pointLightHelper);

    // add an ambient light
    this.ambientLight = new THREE.AmbientLight(
      this.ambientLightColor,
      this.ambientLightIntensity
    );
    this.app.scene.add(this.ambientLight);
    const landscapeTexturePath = "./textures/landscape.jpg";
    const textureLoader = new THREE.TextureLoader();

    // Load the landscape texture with better configuration
    const landscapeTexture = textureLoader.load(landscapeTexturePath);
    landscapeTexture.wrapS = THREE.ClampToEdgeWrapping;
    landscapeTexture.wrapT = THREE.ClampToEdgeWrapping;

    // Adjust texture properties
    landscapeTexture.repeat.set(1, 1);
    landscapeTexture.offset = new THREE.Vector2(0, 0);

    // Create the sphere with adjusted size and segments
    const landscapeSphereGeometry = new THREE.SphereGeometry(
      20, // radius
      64, // widthSegments (increased for smoother appearance)
      32, // heightSegments
      0, // phiStart - where to start horizontally (0 to 2π)
      Math.PI * 2, // phiLength - how much to wrap horizontally
      0, // thetaStart - where to start vertically (0 to π)
      Math.PI // thetaLength - how much to wrap vertically
    );

    const landscapeSphereMaterial = new THREE.MeshBasicMaterial({
      map: landscapeTexture,
      side: THREE.BackSide,
      // Add these properties to help with seams
      transparent: true,
      opacity: 1,
      // Optional: Add a slight color tint to help blend the seam
      color: 0xffffff,
    });

    // Create the sphere mesh with the geometry and material
    const landscapeSphere = new THREE.Mesh(
      landscapeSphereGeometry,
      landscapeSphereMaterial
    );

    landscapeSphere.position.set(0, 10, 0);
    // Add a slight rotation to help hide the seam if needed
    landscapeSphere.rotation.y = Math.PI / 2;
    // Add the sphere to the scene
    this.app.scene.add(landscapeSphere);

    // Load the texture for the plane (floor)
    const floorTexture = textureLoader.load("./textures/wood_floor.jpg");
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(4, 4);
    const texturedPlaneMaterial = new THREE.MeshPhongMaterial({
      map: floorTexture,
      shininess: 30,
    });

    // Table
    this.table = new Table("Table", 0, 0, 0);
    this.table.traverse((object) => {
      object.castShadow = true;
      object.receiveShadow = true;
    });
    this.table.addToScene(this.app.scene);

    // Plate
    this.plate = new Plate("Plate", 0, 1.6, 0);
    this.plate.traverse((object) => {
      object.castShadow = true;
      object.receiveShadow = true;
    });
    this.plate.addToScene(this.app.scene);

    // Cake
    this.cake = new Cake("Cake", 0, 1.65, 0);
    this.cake.traverse((object) => {
      object.castShadow = true;
      object.receiveShadow = true;
    });
    this.cake.addToScene(this.app.scene);

    // Rug
    this.rug = new Rug("Rug", 0, 0, 0);
    this.rug.addToScene(this.app.scene);

    // Candle
    this.candle = new Candle("Candle", 0, 1.65 + this.cake.height, 0);
    this.candle.traverse((object) => {
      object.castShadow = true;
      object.receiveShadow = true;
    });
    this.candle.addToScene(this.app.scene);

    // Spotlight
    this.spotlight = new SpotlightObject("Spotlight", -2, 1, 0);
    this.spotlight.addToScene(this.app.scene);

    // Board
    const board = new Board("Board", 4, 3, 0.02, 0.05, 0, 4, 10);
    board.addToScene(this.app.scene);

    // Chair 1
    const chair = new Chair("Chair", 0, 0, 1);
    this.chair = chair;
    this.chair.addToScene(this.app.scene);

    // Chair 2
    const chair2 = new Chair("Chair2", 0, 0, -1);
    this.chair2 = chair2;
    this.chair2.rotation.y = Math.PI;
    this.chair2.addToScene(this.app.scene);

    // Spring
    this.spring = new Spring("Spring", 0.1, 1, 20, 200, 1.5, 1.65, 0, 0x808080);
    this.spring.addToScene(this.app.scene);
    // Flower

    const flower = new Flower("Flower", 5, 3.8, 5, 0.3);
    flower.addToScene(this.app.scene);

    // Creating a jar
    const jar = new Jar("Jar", 5, 0.1, 5);
    jar.scale.set(0.125, 0.125, 0.125);
    jar.addToScene(this.app.scene);

    // Creating a newspaper
    const newspaper = new Newspaper("myNewspaper", 1, 1.6, -0.5, 3, 3, 3);
    newspaper.scale.set(0.25, 0.25, 0.25);
    newspaper.rotateX(-Math.PI / 2);
    newspaper.rotateZ(-Math.PI / 2);
    newspaper.addToScene(this.app.scene);

    // Creating a bookshelf
    const bookshelf = new Bookshelf("myBookshelf", -9.1, 3, 0, true);
    bookshelf.rotateY(Math.PI / 2);
    bookshelf.addToScene(this.app.scene);

    // Creating a bookshelf for the moving spring
    const bookshelf2 = new Bookshelf("myBookshelf", 9.99, 1, -5, false);
    // Scale the bookshelf on the X-axis to make it narrower
    bookshelf2.scale.set(0.5, 1, 1.5);
    bookshelf2.rotateY(Math.PI / 2);
    bookshelf2.addToScene(this.app.scene);

    this.spring2 = new Spring("Spring", 0.5, 2, 2, 20, 9, 3.75, -5.9, 0x05faac);
    this.spring2.rotateX(Math.PI / 2);
    this.spring2.addToScene(this.app.scene);

    this.buildBox();

    // Create a Plane Mesh with basic material

    let plane = new THREE.PlaneGeometry(20, 20);
    this.planeMesh = new THREE.Mesh(plane, texturedPlaneMaterial);
    this.planeMesh.rotation.x = -Math.PI / 2;
    this.planeMesh.position.y = -0;
    this.planeMesh.receiveShadow = true;
    this.app.scene.add(this.planeMesh);

    const borderTexturePath = "./textures/wood_frame.jpg";

    // Create and add the walls
    this.createWalls();

    const windowObj = new Window(
      "LandscapeWindow",
      0,
      4,
      -10.1,
      3,
      2,
      borderTexturePath
    );
    windowObj.addToScene(this.app.scene);
    // Create and add the paintings
    const painting1 = new Painting(
      "Student1Painting",
      10,
      4,
      5,
      2,
      3,
      "./textures/landscape.jpg",
      borderTexturePath
    );
    painting1.rotateY(-Math.PI / 2); // Rotate to face inward
    painting1.addToScene(this.app.scene);

    const painting2 = new Painting(
      "Student2Painting",
      10,
      4,
      2,
      2,
      3,
      "./textures/landscape21.jpeg",
      borderTexturePath
    );
    painting2.rotateY(-Math.PI / 2); // Rotate to face inward
    painting2.addToScene(this.app.scene);

    const mirrorWidth = 4;
    const mirrorHeight = 6;
    const frameThickness = 0.2;
    const frameDepth = 0.1;

    // Load wood texture for the frame
    const frameTexture = textureLoader.load("./textures/wood_frame.jpg");
    frameTexture.wrapS = frameTexture.wrapT = THREE.RepeatWrapping;
    frameTexture.repeat.set(1, 1);

    // Create frame material
    const frameMaterial = new THREE.MeshPhongMaterial({
      map: frameTexture,
      color: 0x8b4513, // Saddle brown color
      specular: 0x222222,
      shininess: 30,
    });

    // Create mirror
    const mirrorGeometry = new THREE.PlaneGeometry(mirrorWidth, mirrorHeight);
    this.mirror = new Reflector(mirrorGeometry, {
      clipBias: 0.003,
      textureWidth: window.innerWidth * window.devicePixelRatio,
      textureHeight: window.innerHeight * window.devicePixelRatio,
      color: 0x889999,
    });

    // Create frame pieces
    const frameTop = new THREE.Mesh(
      new THREE.BoxGeometry(
        mirrorWidth + frameThickness * 2,
        frameThickness,
        frameDepth
      ),
      frameMaterial
    );
    const frameBottom = frameTop.clone();
    const frameLeft = new THREE.Mesh(
      new THREE.BoxGeometry(
        frameThickness,
        mirrorHeight + frameThickness * 2,
        frameDepth
      ),
      frameMaterial
    );
    const frameRight = frameLeft.clone();

    // Position frame pieces
    frameTop.position.y = mirrorHeight / 2 + frameThickness / 2;
    frameBottom.position.y = -mirrorHeight / 2 - frameThickness / 2;
    frameLeft.position.x = -mirrorWidth / 2 - frameThickness / 2;
    frameRight.position.x = mirrorWidth / 2 + frameThickness / 2;

    // Create a group to hold mirror and frame
    const mirrorWithFrame = new THREE.Group();
    mirrorWithFrame.add(this.mirror);
    mirrorWithFrame.add(frameTop);
    mirrorWithFrame.add(frameBottom);
    mirrorWithFrame.add(frameLeft);
    mirrorWithFrame.add(frameRight);

    // Position and rotate the entire mirror assembly
    mirrorWithFrame.position.set(-9.9, 4, 4.5);
    mirrorWithFrame.rotation.y = Math.PI / 2;

    // Add shadow casting for frame pieces
    [frameTop, frameBottom, frameLeft, frameRight].forEach((frame) => {
      frame.castShadow = true;
      frame.receiveShadow = true;
    });

    this.app.scene.add(mirrorWithFrame);
  }

  /**
   * updates the diffuse plane color and the material
   * @param {THREE.Color} value
   */
  updateDiffusePlaneColor(value) {
    this.diffusePlaneColor = value;
    this.planeMaterial.color.set(this.diffusePlaneColor);
  }
  /**
   * updates the specular plane color and the material
   * @param {THREE.Color} value
   */
  updateSpecularPlaneColor(value) {
    this.specularPlaneColor = value;
    this.planeMaterial.specular.set(this.specularPlaneColor);
  }
  /**
   * updates the plane shininess and the material
   * @param {number} value
   */
  updatePlaneShininess(value) {
    this.planeShininess = value;
    this.planeMaterial.shininess = this.planeShininess;
  }

  rebuildBox() {
    // remove boxMesh if exists
    if (this.boxMesh !== undefined && this.boxMesh !== null) {
      this.app.scene.remove(this.boxMesh);
    }
    this.buildBox();
    this.lastBoxEnabled = null;
  }

  /**
   * updates the box mesh if required
   * this method is called from the render method of the app
   * updates are trigered by boxEnabled property changes
   */
  updateBoxIfRequired() {
    if (this.boxEnabled !== this.lastBoxEnabled) {
      this.lastBoxEnabled = this.boxEnabled;
      if (this.boxEnabled) {
        this.app.scene.add(this.boxMesh);
      } else {
        this.app.scene.remove(this.boxMesh);
      }
    }
  }

  /**
   * updates the contents
   * this method is called from the render method of the app
   *
   */
  update() {
    // check if box mesh needs to be updated
    this.updateBoxIfRequired();

    // sets the box mesh position based on the displacement vector
    this.boxMesh.position.x = this.boxDisplacement.x;
    this.boxMesh.position.y = this.boxDisplacement.y;
    this.boxMesh.position.z = this.boxDisplacement.z;
    this.toggleCake();
    this.togglePlate();
    this.toggleCandle();
    this.toggleSpring();
    this.toggleTable();
    this.toggleRug();
    this.toggleSpotlight();
    if (this.spring2) {
      this.spring2.rotation.y += 0.01; // Rotate the spring
    }
  }

  updateSpotLight() {
    this.spotLightHelper.update(); // Keep helper synced with light changes
  }

  /**
   * toggles the visibility of the cake
   */

  toggleCake() {
    if (this.cake) {
      this.cake.visible = this.cakeVisible;
    }
  }

  /**
   * toggles the visibility of the plate
   */

  togglePlate() {
    if (this.plate) {
      this.plate.visible = this.plateVisible;
    }
  }

  /**
   * toggles the visibility of the candle
   */

  toggleCandle() {
    if (this.candle) {
      this.candle.visible = this.candleVisible;
    }
  }

  /**
   * toggles the visibility of the spring
   */

  toggleSpring() {
    if (this.spring) {
      this.spring.visible = this.springVisible;
    }
  }

  /**
   * toggles the visibility of the table
   *
   */
  toggleTable() {
    if (this.table) {
      this.table.visible = this.tableVisible;
    }
  }

  /**
   * toggles the visibility of the rug
   *
   */
  toggleRug() {
    if (this.rug) {
      this.rug.visible = this.rugVisible;
    }
  }

  /**
   * toggles the visibility of the spotlight
   *
   */

  toggleSpotlight() {
    if (this.spotLight) {
      this.spotLight.visible = this.spotlightVisible;
    }
    if (this.spotlight) {
      this.spotlight.visible = this.spotlightVisible;
    }
  }

  /**
   * Updates the ambient light color
   * @param {number} color
   */

  updateAmbientLightColor(color) {
    this.ambientLightColor = color;
    this.ambientLight.color.set(color);
  }

  /**
   * Updates the ambient light intensity
   * @param {number} intensity
   */

  updateAmbientLightIntensity(intensity) {
    this.ambientLightIntensity = intensity;
    this.ambientLight.intensity = intensity;
  }
}

export { MyContents };
