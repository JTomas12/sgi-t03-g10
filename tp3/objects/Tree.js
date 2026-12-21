import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Representation of a tree object.
 * @extends SceneObject
 */
class Tree extends SceneObject {
    /**
     * Constructs a tree object.
     * @constructor
     * @param {String} name - The name of the tree object.
     * @param {number} x - The x-coordinate of the tree's position.
     * @param {number} y - The y-coordinate of the tree's position.
     * @param {number} z - The z-coordinate of the tree's position.
     * @param {number} trunkHeight - The height of the tree's trunk.
     * @param {number} trunkRadius - The radius of the tree's trunk.
     * @param {number} foliageRadius - The radius of the tree's foliage.
     * @param {String} trunkColor - The color of the trunk.
     * @param {String} foliageColor - The color of the foliage.
     */
    constructor(
        name,
        x,
        y,
        z,
        trunkHeight = 2,
        trunkRadius = 0.2,
        foliageRadius = 1,
        trunkColor = 0x8b4513,
        foliageColor = 0x228b22
    ) {
        // Call the parent class constructor
        super(name, x, y, z);

        // Build the tree geometry
        this.buildTree(trunkHeight, trunkRadius, foliageRadius, trunkColor, foliageColor);
    }

    /**
     * Builds the tree geometry and materials.
     * @param {number} trunkHeight - The height of the tree's trunk.
     * @param {number} trunkRadius - The radius of the tree's trunk.
     * @param {number} foliageRadius - The radius of the tree's foliage.
     * @param {String} trunkColor - The color of the trunk.
     * @param {String} foliageColor - The color of the foliage.
     */
    buildTree(trunkHeight, trunkRadius, foliageRadius, trunkColor, foliageColor) {
        // Create the trunk
        const trunkGeometry = new THREE.CylinderGeometry(
            trunkRadius, // Top radius
            trunkRadius, // Bottom radius
            trunkHeight, // Height
            16 // Segments
        );
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: trunkColor });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);

        // Position the trunk
        trunk.position.y = trunkHeight / 2;
        this.addSubObject(trunk);

        // Create the foliage
        const foliageGeometry = new THREE.SphereGeometry(
            foliageRadius, // Radius
            16, // Width segments
            16 // Height segments
        );
        const foliageMaterial = new THREE.MeshStandardMaterial({ color: foliageColor });
        const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);

        foliage.scale.set(1, 1.8, 1);

        // Position the foliage on top of the trunk
        foliage.position.y = trunkHeight + (foliageRadius * 1.8) / 2;
        this.addSubObject(foliage);
    }

    /**
     * Adds the tree to a given scene.
     * @param {THREE.Scene} scene - The scene to which the tree will be added.
     */
    addToScene(scene) {
        scene.add(this);
    }
}

export { Tree };
