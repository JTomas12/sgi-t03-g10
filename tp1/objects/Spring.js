/**
 * @file Spring.js
 * @class Spring
 * @extends SceneObject
 * @desc Representation of a spring object with a spiral curve.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple spring object represented by a spiral curve.
 */

class Spring extends SceneObject {

        /**
     * Constructs a Spring object.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} radius - The radius of the spring.
     * @param {number} height - The total height of the spring.
     * @param {number} turns - The number of turns in the spring.
     * @param {number} segments - The number of segments (resolution of the spring).
     * @param {number} x - The x-coordinate of the spring's position.
     * @param {number} y - The y-coordinate of the spring's position.
     * @param {number} z - The z-coordinate of the spring's position.
     * @param {String} color - The color of the spring.
     */

        constructor(name, radius = 1, height = 5, turns = 10, segments = 200, x = 0, y = 0, z = 0, color = 0x808080        ) {
                // Call the constructor of the parent class 'SceneObject'
                super(name, x, y, z);
        
                this.radius = radius;
                this.height = height;
                this.turns = turns;
                this.segments = segments;
                this.color = color;
        
                this.buildSpring();
            }

             /**
     * Builds the spiral spring using a curve.
     */
    buildSpring() {
        const points = [];

        // Loop to generate points for the spiral
        for (let i = 0; i < this.segments *2; i++) {
            const angle = (i / this.segments) *  2 * Math.PI; // Calculate angle for each point
            const x = (this.radius + 0.1) * Math.cos(angle); // X coordinate (circular motion)
            const z = (this.radius + 0.1) * Math.sin(angle); // Z coordinate (circular motion)
            const y = i * (this.height / (this.segments * 2));  // Y coordinate (linear progression upward)

            points.push(new THREE.Vector3(x, y, z)); 
        }

    
        const curve = new THREE.CatmullRomCurve3(points,false, 'centripetal');

       
        const geometry = new THREE.TubeGeometry(curve, 100, 0.05, 8, false);

        
        const material = new THREE.MeshPhongMaterial({
                color: this.color,
                specular: "#FFFFFF", // White specular highlight for metallic look
                emissive: "#000000", 
                shininess: this.shininess
            });

        // Create the line object
        const spring = new THREE.Mesh(geometry, material);

        // Create the end caps for the spring
        const capGeometry = new THREE.SphereGeometry(0.05, 10, 10);
        const cap1 = new THREE.Mesh(capGeometry, material);
        const cap2 = new THREE.Mesh(capGeometry, material);

        // Enable shadows for the spring and caps
        spring.castShadow = true;
        spring.receiveShadow = true;

        cap1.castShadow = true;
        cap1.receiveShadow = true;

        cap2.castShadow = true;
        cap2.receiveShadow = true;

        cap1.position.copy(points[0]);
        cap2.position.copy(points[points.length - 1]);

        // Add caps to the spring object
        spring.add(cap1);
        spring.add(cap2);

        // Add the spring to the object
        this.addSubObject(spring);
    }



}

export { Spring };