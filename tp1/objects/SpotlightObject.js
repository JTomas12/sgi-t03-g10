/**
 * @file Spotlight.js
 * @class Spotlight
 * @extends SceneObject
 * @desc Representation of a film set spotlight with barn doors and tripod legs.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Film set spotlight with a cylindrical body, lens, barn doors, and tripod legs.
 */
class SpotlightObject extends SceneObject {

    /**
     * Constructs a Spotlight object.
     * @constructor
     * @param {String} name - name of the object.
     * @param {number} x - The x-coordinate of the spotlight's position.
     * @param {number} y - The y-coordinate of the spotlight's position.
     * @param {number} z - The z-coordinate of the spotlight's position.
     */
    constructor(name, x, y, z) {
        // Call the constructor of the parent class 'Object'
        super(name, x, y, z);

        // Build the spotlight parts
        this.buildSpotlightBody();
        this.buildLens();
        this.buildBarnDoors();
        this.buildTripodLegs();  // New method for tripod legs

        this.rotation.z = -Math.PI / 6;
    }

    /**
     * Builds the cylindrical body of the spotlight.
     */
    buildSpotlightBody() {
        const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 32); // Radius, Radius, Height, Segments
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: '#333333', // Dark metallic color for the body
            shininess: 100,
        });

        const spotlightBody = new THREE.Mesh(bodyGeometry, bodyMaterial);

        // Rotate and position the body of the spotlight
        spotlightBody.rotation.z = Math.PI / 2; // Rotate to point forward
        spotlightBody.position.set(-4.2, 1, 0); // Raised to fit on top of the tripod

        this.addSubObject(spotlightBody);
    }

    /**
     * Builds the lens at the front of the spotlight.
     */
    buildLens() {
        const lensGeometry = new THREE.ConeGeometry(0.4, 0.8, 32); // Radius, Height, Segments
        const lensMaterial = new THREE.MeshPhongMaterial({
            color: '#ffffff', // Bright color for the lens
            shininess: 200,
            emissive: '#ffffff' // Simulate light emission
        });

        const spotlightLens = new THREE.Mesh(lensGeometry, lensMaterial);
        
        // Position the lens at the front of the spotlight
        spotlightLens.position.set(-4, 1, 0); // Slightly ahead of the body


        spotlightLens.rotation.z = Math.PI / 2;
    

        this.addSubObject(spotlightLens);
    }

    /**
     * Builds the barn doors for the spotlight, which help focus the light.
     */
    buildBarnDoors() {
        const barnDoorGeometry = new THREE.PlaneGeometry(0.8, 0.8); // Width and height for each barn door
        const barnDoorMaterial = new THREE.MeshPhongMaterial({
            color: '#111111', // Dark color for the barn doors
            side: THREE.DoubleSide, // Render both sides
        });

        // Four barn doors (top, bottom, left, right)
        const topDoor = new THREE.Mesh(barnDoorGeometry, barnDoorMaterial);
        const bottomDoor = topDoor.clone();
        const leftDoor = topDoor.clone();
        const rightDoor = topDoor.clone();

        // Position the barn doors around the lens
        topDoor.position.set(-3.5, 1, 0.5);  
        topDoor.rotation.y = -Math.PI / 6;   // Tilted slightly forward

        bottomDoor.position.set(-3.5, 1, -0.5);  
        bottomDoor.rotation.y = Math.PI / 6;     // Tilted slightly backward

        leftDoor.position.set(-3.5, 1.5, 0);    // Left of the lens
        leftDoor.rotation.x = -Math.PI / 2;     // Tilted slightly outward

        rightDoor.position.set(-3.5, 0.5, 0);    // Right of the lens
        rightDoor.rotation.x = Math.PI / 2;     // Tilted slightly inward

        // Enable shadows for the barn doors
        topDoor.castShadow = true;
        topDoor.receiveShadow = true;
        bottomDoor.castShadow = true;
        bottomDoor.receiveShadow = true;
        leftDoor.castShadow = true;
        leftDoor.receiveShadow = true;
        rightDoor.castShadow = true;
        rightDoor.receiveShadow = true

        // Add the barn doors to the spotlight
        this.addSubObject(topDoor);
        this.addSubObject(bottomDoor);
        this.addSubObject(leftDoor);
        this.addSubObject(rightDoor);
    }

    /**
     * Builds the tripod legs for the spotlight.
     */
    buildTripodLegs() {
        const legMaterial = new THREE.MeshPhongMaterial({
            color: '#444444',  // Dark metallic color for the legs
            shininess: 100,
        });

        // Create the geometry for the legs (thin cylinders)
        const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 4, 32); // Radius, Radius, Height, Segments

        // Three legs forming a tripod
        const leg1 = new THREE.Mesh(legGeometry, legMaterial);
        const leg2 = leg1.clone();
        const leg3 = leg1.clone();
        const leg4 = leg1.clone();

        leg2.scale.set(1, 1.2, 1);  // Longer leg for the back



        leg1.position.set(-2.5, -0.8, 0);
        leg2.position.set(-4, -1, 0);
        leg3.position.set(-3.2, -1.2, -0.7);
        leg4.position.set(-3.2, -1.2, 0.7);

        leg1.rotation.z = Math.PI / 4;  // Slight tilt for stability
        leg2.rotation.z = -Math.PI;
        leg3.rotation.z = Math.PI / 8 ;
        leg3.rotation.x = Math.PI / 8 ;
        leg4.rotation.z = Math.PI / 8 ;
    
        leg4.rotation.x = -Math.PI / 8;

        // Enable shadows for the legs

        leg1.castShadow = true;
        leg2.castShadow = true;
        leg3.castShadow = true;
        leg4.castShadow = true;
        leg1.receiveShadow = true;
        leg2.receiveShadow = true;
        leg3.receiveShadow = true;
        leg4.receiveShadow = true;

        // Add the legs to the spotlight
        this.addSubObject(leg1);
        this.addSubObject(leg2);
        this.addSubObject(leg3);
        this.addSubObject(leg4);
    }
}

export { SpotlightObject };

