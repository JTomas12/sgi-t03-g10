/**
 * @file Chair.js
 * @class Chair
 * @extends SceneObject
 * @desc Representation of a simple chair with a square seat, four legs, and a backrest.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple chair object consisting of a square seat, four legs, and a backrest.
 */
class Chair extends SceneObject {

    /**
     * Constructs a Chair object representing a chair.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the chair's position.
     * @param {number} y - The y-coordinate of the chair's position.
     * @param {number} z - The z-coordinate of the chair's position.
     */
    constructor(name, x, y, z) {
        // Call the constructor of the parent class 'SceneObject'
        super(name, x, y, z);

        this.buildSeat();
        this.buildLegs();
        this.buildBackrest();
    }

    /**
     * Builds the chair seat (a box).
     */
    buildSeat() {
        const seatGeometry = new THREE.BoxGeometry(1.5, 0.2, 1.5); // Square seat
        const textureLoader = new THREE.TextureLoader();
        const seatTexture = textureLoader.load('./textures/wood_frame.jpg');
        const seatMaterial = new THREE.MeshPhongMaterial({
            map: seatTexture, // Apply the loaded texture
            specular: '#8B4513', // Add some specular reflection for realism
            shininess: 20, // Adjust shininess to your preference
        });

        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.set(0, 1, 0); // Position seat at a comfortable height

        // Enable shadows for the seat
        seat.castShadow = true;
        seat.receiveShadow = true;

        // Add the seat as a sub-object
        this.addSubObject(seat);
    }

    /**
     * Builds the chair legs (four cylinders).
     */
    buildLegs() {
        const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1, 32); // Slim legs
        const legMaterial = new THREE.MeshPhongMaterial({
            color: '#a0702d',  // Base color (wood-like)
            specular: '#ffffff',  // Specular reflection color (white for shiny reflection)
            shininess: 100,  // Higher value for more shininess
        });

        // Define leg positions (corners of the seat)
        const legPositions = [
            [-0.65, 0.5, -0.65],  // Front-left
            [0.65, 0.5, -0.65],   // Front-right
            [-0.65, 0.5, 0.65],   // Back-left
            [0.65, 0.5, 0.65],    // Back-right
        ];

        // Create and add each leg
        for (const pos of legPositions) {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(pos[0], pos[1], pos[2]);
            leg.castShadow = true; // Enable shadows for the legs
            leg.receiveShadow = true
            this.addSubObject(leg);
        }
    }

    /**
     * Builds the chair backrest (a vertical box).
     */
    buildBackrest() {
        const backrestGeometry = new THREE.BoxGeometry(1.5, 1.5, 0.2); // Tall backrest
        const textureLoader = new THREE.TextureLoader();
        const backTexture = textureLoader.load('./textures/wood_frame.jpg');
        const backrestMaterial = new THREE.MeshPhongMaterial({
            map: backTexture, // Apply the loaded texture
            specular: '#8B4513', // Add some specular reflection for realism
            shininess: 20, // Adjust shininess to your preference
        });

        const backrest = new THREE.Mesh(backrestGeometry, backrestMaterial);
        backrest.position.set(0, 1.8, 0.65); // Position behind the seat

        // Enable shadows for the backrest
        backrest.castShadow = true;
        backrest.receiveShadow = true;

        // Add the backrest as a sub-object
        this.addSubObject(backrest);
    }

}

export { Chair };
