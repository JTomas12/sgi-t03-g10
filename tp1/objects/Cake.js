/**
 * @file Cake.js
 * @class Cake
 * @extends SceneObject
 * @desc Representation of a cake object.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Cake without a slice.
 */
class Cake extends SceneObject {

    /**
     * Constructs a Cake object without slice.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the cake's position.
     * @param {number} y - The y-coordinate of the cake's position.
     * @param {number} z - The z-coordinate of the cake's position.
     * @param {number} radius - The radius of the cake.
     * @param {number} height - The height of the cake.
     * @param {number} sliceAngle - The angle of the slice.
     */
    constructor(name, x, y, z, radius=0.4, height=0.4, sliceAngle=Math.PI * 5 / 3) {
        // Call the constructor of the parent class 'Object'
        super(name, x, y, z);

        this.radius = radius;
        this.height = height;
        this.sliceAngle = sliceAngle;

        const cakeInsideTexture = new THREE.TextureLoader().load('./textures/cake_texture.jpg');
        this.capMaterial = new THREE.MeshStandardMaterial({
            map: cakeInsideTexture,
        })
        
        this.buildCake();
    }

    /**
     * Builds the cake with a missing slice.
     */
    buildCake() {
        // Create the geometry for the partial cylinder (cake with missing slice)
        const cakeGeometry = new THREE.CylinderGeometry(
            this.radius,                 // Top radius
            this.radius,                 // Bottom radius
            this.height,                 // Height
            32,                          // Radial segments for smoothness
            1,                           // Height segments
            false,                       // Not open-ended (closed top and bottom)
            0,                           // Start angle (default to 0)
         this.sliceAngle,
         false // Total angle (2π - slice angle to remove part of the cylinder)
        );

        // Create a material for the cake
        const cakeMaterial = new THREE.MeshPhongMaterial({
            color: '#800080',    // Yellowish cake color
            shininess: 50,
            side: THREE.DoubleSide // Render both sides (if needed for interior)
        });

        // Create the cake mesh and add it to the scene
        const cakeMesh = new THREE.Mesh(cakeGeometry, cakeMaterial);

        // Position the cake mesh in the scene
        cakeMesh.position.set(0, this.height / 2, 0);

        // Enable shadows for the cake
        cakeMesh.castShadow = true;
        cakeMesh.receiveShadow = true;

        // Add the cake mesh as a sub-object
        this.addSubObject(cakeMesh);

        // Add the slice caps to the cake
        this.addSliceCaps();
    }

    addSliceCaps() {
        // Geometry for the slice caps (thin planes)
        const capGeometry = new THREE.PlaneGeometry(this.radius, this.height);  // Height of the cake and radius for proper size
    
        // First cap (side of the missing slice)
        const cap1 = new THREE.Mesh(capGeometry, this.capMaterial);
        cap1.rotation.y = Math.PI/2 + this.sliceAngle;  // Rotate to align with the first edge of the missing slice
        cap1.position.x = Math.cos(Math.PI -(Math.PI/2 + this.sliceAngle)) * this.radius/2;                  // X position based on the first slice edge
        cap1.position.z = Math.sin(Math.PI -(Math.PI/2 + this.sliceAngle)) * this.radius/2;                  // Z position for the first slice edge
        cap1.position.y = this.height/2;  // Position at the top of the cake
    
        // Second cap (other side of the missing slice)
        const cap2 = new THREE.Mesh(capGeometry, this.capMaterial);
        cap2.rotation.y = -Math.PI / 2;  // Rotate to align with the second edge of the missing slice
        cap2.position.z = this.radius/2;
        cap2.position.y = this.height/2;  // Position at the top of the cake

        // Enable shadows for the caps
        cap1.castShadow = true;
        cap1.receiveShadow = true;
        cap2.castShadow = true;
        cap2.receiveShadow = true;
    
        // Add both caps to the cake
        this.addSubObject(cap1);
        this.addSubObject(cap2);
    }
    
}

export { Cake }