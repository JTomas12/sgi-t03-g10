/**
 * @file Park
 * @class Park
 * @desc Representation of a park area for balloons.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Park
 */
class Park {
    /**
     * Constructs a park object.
     * @constructor
     * @param {String} name - Name of the park.
     * @param {number} x - The x-coordinate of the park's center.
     * @param {number} y - The y-coordinate of the park's center.
     * @param {number} z - The z-coordinate of the park's center.
     * @param {number} width - The width of the park.
     * @param {number} length - The length of the park.
     * @param {String} texturePath - Path to the texture for the park ground.
     */
    constructor(name, x, y, z, width, length, texturePath = null) {

        this.name = name;
        this.position = new THREE.Vector3(x, y, z);
        this.width = width;
        this.length = length;
        this.texturePath = texturePath;

        this.ground = null;
        this.balloons = [];
        this.buildPark();

        this.indexZ=8;
    }

    /**
     * Builds the park, including the ground and boundaries.
     */
    buildPark() {
        const groundGeometry = new THREE.PlaneGeometry(this.width, this.length);
        groundGeometry.rotateX(-Math.PI / 2);
        let groundMaterial;

        if (this.texturePath) {
            const textureLoader = new THREE.TextureLoader();
            const texture = textureLoader.load(this.texturePath);
            groundMaterial = new THREE.MeshStandardMaterial({ map: texture });
        } else {
            groundMaterial = new THREE.MeshStandardMaterial({ color: 0x228b22 });
        }

        this.ground = new THREE.Mesh(groundGeometry, groundMaterial);
        this.ground.position.set(this.position.x, this.position.y, this.position.z);
        this.ground.receiveShadow = true;

        // Add boundaries
        const boundaryHeight = 2; // Height of the boundary
        const boundaryThickness = 0.5; // Thickness of the boundary
        const boundaryMaterial = new THREE.MeshStandardMaterial({ color: 0x444444 });

        // Create boundaries (walls)
        const boundaries = [
        // Front boundary
        { x: 0, y: this.position.y + boundaryHeight / 2, z: this.position.z + this.length / 2 },
        // Back boundary
        { x: 0, y: this.position.y + boundaryHeight / 2, z: this.position.z - this.length / 2 },
        // Left boundary
        { x: - this.width / 2, y: this.position.y + boundaryHeight / 2, z: this.position.z, rotationY: Math.PI / 2 },
        // Right boundary
        { x: this.width / 2, y: this.position.y + boundaryHeight / 2, z: this.position.z, rotationY: Math.PI / 2 },
        ];

        boundaries.forEach(({ x, y, z, rotationY }) => {
            const boundaryGeometry = new THREE.BoxGeometry(
                rotationY ? this.length : this.width, // Adjust width or length based on orientation
                boundaryHeight,
                boundaryThickness
        );
        const boundaryMesh = new THREE.Mesh(boundaryGeometry, boundaryMaterial);
        boundaryMesh.position.set(x, y, z);

        if (rotationY) {
            boundaryMesh.rotation.y = rotationY; // Rotate for side walls
        }


        this.ground.add(boundaryMesh); // Attach the boundary to the ground
        });
    }

    /**
     * Adds the park to a given scene.
     * @param {THREE.Scene} scene - The Three.js scene to which the park will be added.
     */
    addToScene(scene) {
            scene.add(this.ground);
    
            // Add all balloons to the scene
            this.balloons.forEach((balloon) => balloon.addToScene(scene));
    }

    /**
     * Adds a balloon to the park.
     * @param {Balloon} balloon - The balloon object to add to the park.
     */
    addBalloon(balloon) {
        this.balloons.push(balloon);

        console.log(this.balloons);

        // Position the balloon randomly within the park bounds
        const randomX = this.position.x + Math.random() * (this.width -1) - (this.width-1) / 2;

        balloon.updatePosition(randomX, this.position.y + 1, this.indexZ); // Elevate slightly

        this.indexZ -= 4;
    }

    /**
     * Removes a balloon from the park.
     * @param {Balloon} balloon - The balloon object to remove.
     */
    removeBalloon(balloon) {
        const index = this.balloons.indexOf(balloon);
        if (index !== -1) {
            this.balloons.splice(index, 1);
        }
    }
}

export { Park };
