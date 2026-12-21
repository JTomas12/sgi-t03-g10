/**
 * @file Rug.js
 * @class Rug
 * @extends SceneObject
 * @desc Representation of a rug object.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple rug object.
 */
class Rug extends SceneObject {

    /**
     * Constructs a Rug object representing a rug.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the rug's position.
     * @param {number} y - The y-coordinate of the rug's position.
     * @param {number} z - The z-coordinate of the rug's position.
     * @param {number} radius - The radius of the rug.
     * @param {number} height - The height (or thickness) of the rug.
     */
    constructor(name, x, y, z, radius=3, height=0.01) {
        // Call the constructor of the parent class 'SceneObject'
        super(name, x, y, z);

        this.radius = radius;
        this.height = height;

        this.buildRug();
    }

    /**
     * Builds the rug (a flat cylinder).
     */
    buildRug() {
        // Create the base of the rug (a flat cylinder)
        const textureLoader = new THREE.TextureLoader();
        const rugTexture = textureLoader.load('./textures/rug_texture.jpg');
        const rugGeometry = new THREE.CylinderGeometry(this.radius, this.radius, this.height, 32); // Flat cylinder
        const rugMaterial = new THREE.MeshPhongMaterial({
            map: rugTexture, // Apply the loaded texture
            specular: '#808080', // Add some specular reflection for realism
            shininess: 10, // Adjust shininess to your preference
        });
        const rugMesh = new THREE.Mesh(rugGeometry, rugMaterial);

        // Enable shadows for the rug base
        rugMesh.castShadow = false; // Rugs typically don't cast strong shadows
        rugMesh.receiveShadow = true;

        // Add the rug to the scene or object
        this.addSubObject(rugMesh);
    }
}

export { Rug }
