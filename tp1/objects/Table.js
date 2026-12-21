/**
 * @file Table.js
 * @class Table
 * @extends SceneObject
 * @desc Representation of a simple wooden table with metal legs.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple table object consisting of a square top and four round legs.
 */
class Table extends SceneObject {

    /**
     * Constructs a Table object representing a table.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} x - The x-coordinate of the table's position.
     * @param {number} y - The y-coordinate of the table's position.
     * @param {number} z - The z-coordinate of the table's position.
     */
    constructor(name, x, y, z) {
        // Call the constructor of the parent class 'Object'
        super(name, x, y, z);
    

        this.buildTableTop();
        this.buildTableLegs();
    }

        /**
     * Builds the table top (a box).
     */
        buildTableTop() {
            const textureLoader = new THREE.TextureLoader();
            const tableTopTexture = textureLoader.load('./textures/table.jpg');
        
            
            const topGeometry = new THREE.BoxGeometry(4, 0.2, 2); 
        
            const topMaterial = new THREE.MeshPhongMaterial({
                map: tableTopTexture, // Apply the loaded texture
                specular: '#a0522d', // Add some specular reflection for realism
                shininess: 20, // Adjust shininess to your preference
            });
        
            const tableTop = new THREE.Mesh(topGeometry, topMaterial);
        
            // Position the top of the table 
            tableTop.position.set(0, 1.5, 0); // Adjust height above the ground

            // Enable shadows for the table top
            tableTop.castShadow = true;
            tableTop.receiveShadow = true;
        
            // Add the table top as a sub-object
            this.addSubObject(tableTop);
        }
        

     /**
     * Builds the table legs (four cylinders or boxes).
     */
     buildTableLegs() {
        const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 1.5, 32); 
    
        const legMaterial = new THREE.MeshPhongMaterial({
            color: '#a0702d',  // Base color (wood-like)
            specular: '#ffffff',  // Specular reflection color (white for shiny reflection)
            shininess: 100,  // Higher value for more shininess
        });
    
        // Adjust the positions of the four legs for the larger table
        const legPositions = [
            [-1.8, 0.75, -0.9],  // Front-left
            [1.8, 0.75, -0.9],   // Front-right
            [-1.8, 0.75, 0.9],   // Back-left
            [1.8, 0.75, 0.9],    // Back-right
        ];
    
        // Create and add each leg
        for (const pos of legPositions) {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(pos[0], pos[1], pos[2]);
            leg.castShadow = true;
            leg.receiveShadow = true;
            this.addSubObject(leg);
        }
    }
    
}

export { Table }