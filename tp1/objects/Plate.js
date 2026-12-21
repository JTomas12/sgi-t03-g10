/**
 * @file Plate.js
 * @class Plate
 * @extends SceneObject
 * @desc Representation of a plate object.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple plate object.
 */
class Plate extends SceneObject {

    /**
     * Constructs a Plate object representing a plate.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the plate's position.
     * @param {number} y - The y-coordinate of the plate's position.
     * @param {number} z - The z-coordinate of the plate's position.
     * @param {number} radius - The radius of the plate.
     * @param {number} height - The height of the plate.
     */
    constructor(name, x, y, z, radius=0.55, height=0.3) {
        // Call the constructor of the parent class 'Object'
        super(name, x, y, z);

        this.radius = radius;
        this.height = height;
        this.innerRadius = radius * 0.8; // Inner radius for the border
        
        this.buildPlate();
    }

    /**
     * Builds the plate (a thin cylinder).
     */
    buildPlate() {
    // Create the base of the plate (a thin cylinder)
    const baseGeometry = new THREE.CylinderGeometry(this.radius, this.radius, 0.002, 32); // Thin cylinder
    const baseMaterial = new THREE.MeshPhongMaterial({ color: '#ffffff', shininess: 80 }); // Light gray with a bit of shine
    const baseMesh = new THREE.Mesh(baseGeometry, baseMaterial);

    // Enable shadows for the plate base
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;

    // Create the border shape (outer and inner circles with an extruded height)
    const borderShape = new THREE.Shape();
    borderShape.absarc(0, 0, this.radius, 0, Math.PI * 2, false); // Outer circle

    const holePath = new THREE.Path();
    holePath.absarc(0, 0, this.innerRadius, 0, Math.PI * 2, false); // Inner circle
    borderShape.holes.push(holePath); // Add the inner circle as a hole

    // Extrude the shape to give the border some height
    const extrudeSettings = {
        depth: 0.05, // Height of the border
        bevelEnabled: false,
        curveSegments: 32
    };
    const borderGeometry = new THREE.ExtrudeGeometry(borderShape, extrudeSettings);
    const borderMaterial = new THREE.MeshPhongMaterial({ color: '#d3d3d3', shininess: 70 });
    const borderMesh = new THREE.Mesh(borderGeometry, borderMaterial);

    // Enable shadows for the plate border
    borderMesh.castShadow = true;
    borderMesh.receiveShadow = true;

    // Position the border on top of the plate base
    borderMesh.rotation.x = -Math.PI / 2; // Rotate to sit flat
    borderMesh.position.y = 0.002; // Position it slightly above the base

    // Add the base and border to the scene or object
    this.addSubObject(baseMesh);
    this.addSubObject(borderMesh);
    }
    
}

export { Plate }