/**
 * @file Flower.js
 * @class Flower
 * @extends SceneObject
 * @desc Representation of a flower with a circular center, polygonal petals, and a curved stem.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc A simple flower object consisting of a circular center, polygonal petals, and a curved stem.
 */
class Flower extends SceneObject {

    /**
     * Constructs a Flower object.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the flower's position.
     * @param {number} y - The y-coordinate of the flower's position.
     * @param {number} z - The z-coordinate of the flower's position.
     * @param {number} radius - The radius of the flower.
     */
    constructor(name, x, y, z, radius) {
        // Call the constructor of the parent class 'SceneObject'
        super(name, x, y, z);

        this.radius = radius;

        this.buildStem();
        this.buildCenter();
        this.buildPetals();
    }

    /**
     * Builds the curved stem of the flower using a curve and a tube geometry.
     */
    buildStem() {
        // Define a curved path for the stem
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.1, -0.5, 0),
            new THREE.Vector3(-0.1, -1, 0),
            new THREE.Vector3(0, -1.5, 0),
        ]);

        // Create tube geometry from the curve
        const stemGeometry = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
        const textureLoader = new THREE.TextureLoader();
        const stemTexture = textureLoader.load('./textures/stem_texture.jpg');
        const stemMaterial = new THREE.MeshPhongMaterial({
            map: stemTexture, 
            color: '#228B22',  
            specular: '#00FF00',  
            shininess: 20,  
        });
        const stem = new THREE.Mesh(stemGeometry, stemMaterial);

        // Enable shadows for the stem
        stem.castShadow = true;
        stem.receiveShadow = true;
        
        // Add the stem as a sub-object
        this.addSubObject(stem);
    }

    /**
     * Builds the flower's center (a circle).
     */
    buildCenter() {
        const centerGeometry = new THREE.SphereGeometry(this.radius, 32, 32);// Center of the flower as a sphere
        const textureLoader = new THREE.TextureLoader();
        const centerTexture = textureLoader.load('./textures/pollen.jpg');
        const centerMaterial = new THREE.MeshPhongMaterial({
            map: centerTexture,
            specular: '#ffff00', 
            shininess: 10,
        });
        const center = new THREE.Mesh(centerGeometry, centerMaterial);
        center.position.set(0, 0, 0); // Place the center of the flower at the top of the stem

        // Enable shadows for the center
        center.castShadow = true;
        center.receiveShadow = true

        // Add the center as a sub-object
        this.addSubObject(center);
    }

    /**
     * Builds the petals of the flower (polygonal shapes).
     */
    buildPetals() {
        
        const petalGeometry = new THREE.ConeGeometry(0.2, 0.5, 3); 
        const textureLoader = new THREE.TextureLoader();
        const petalTexture = textureLoader.load('./textures/petal_texture.jpg');
        const petalMaterial = new THREE.MeshPhongMaterial({
            map: petalTexture, 
            specular: '#FF69B4', 
            shininess: 10, 
        });

        // Define petal positions and rotations
        const petalPositions = [
            { position: [0.3, 0.3, 0], rotation: [0, 0, -Math.PI/4] },  
            { position: [-0.3, 0.3, 0], rotation: [0, 0, Math.PI/4] }, 
            { position: [0.4, -0.2, 0], rotation: [0, 0, -Math.PI/2 + -Math.PI / 8 ] },  
            { position: [-0.4, -0.2, 0], rotation: [0, 0,Math.PI/2 + Math.PI / 8] }, 
            { position: [0, -0.5, 0], rotation: [0, 0, Math.PI ] },    
        ];

        // Create and add each 3D triangular petal
        for (const petalData of petalPositions) {
            const petal = new THREE.Mesh(petalGeometry, petalMaterial);
            petal.position.set(...petalData.position);
            petal.rotation.set(...petalData.rotation);

            // Enable shadows for the petal
            petal.castShadow = true;
            petal.receiveShadow = true;

            this.addSubObject(petal);
        }
    }
}

export { Flower };
