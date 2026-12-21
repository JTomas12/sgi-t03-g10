/**
 * @file Bookshelf.js
 * @class Bookshelf
 * @extends SceneObject
 * @desc Representation of a simple bookshelf attached to a wall with optional books.
 */

import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple bookshelf object consisting of a table top (shelf) and optional books above it.
 */
class Bookshelf extends SceneObject {

    /**
     * Constructs a Bookshelf object representing a shelf with optional books.
     * @constructor
     * @param {String} name - Name of the bookshelf object.
     * @param {number} x - The x-coordinate of the bookshelf's position.
     * @param {number} y - The y-coordinate of the bookshelf's position.
     * @param {number} z - The z-coordinate of the bookshelf's position.
     * @param {boolean} [addBooks=true] - Determines if books are added on the shelf.
     */
    constructor(name, x, y, z, addBooks = true) {
        super(name, x, y, z);

        this.buildShelfTop();
        
        if (addBooks) {
            this.addBooks();
        }
    }

    /**
     * Builds the shelf top (a box against the wall).
     */
    buildShelfTop() {
        const textureLoader = new THREE.TextureLoader();
        const shelfTexture = textureLoader.load('./textures/table.jpg');

        const shelfGeometry = new THREE.BoxGeometry(4, 0.2, 1); // Shelf dimensions

        const shelfMaterial = new THREE.MeshPhongMaterial({
            map: shelfTexture,  // Apply texture to the shelf
            specular: '#8B4513', // Specular reflection for realism
            shininess: 15,      // Adjust shininess
        });

        const shelfTop = new THREE.Mesh(shelfGeometry, shelfMaterial);
        
        // Position the shelf against the wall
        shelfTop.position.set(0, 2, -0.5); // Adjust to fit against the wall

        // Enable shadows for the shelf top
        shelfTop.castShadow = true;
        shelfTop.receiveShadow = true;

        // Add the shelf top as a sub-object
        this.addSubObject(shelfTop);
    }

    /**
     * Adds books to the shelf (small boxes).
     */
    addBooks() {
        const bookGeometry = new THREE.BoxGeometry(0.3, 1, 0.8); // Book dimensions

        const textureLoader = new THREE.TextureLoader();
        const bookTexture = textureLoader.load('./textures/book_cover.jpg');
        
        // Materials for each face of the book
        const bookMaterials = [
            new THREE.MeshPhongMaterial({ color: '#960f0f', specular: '#333333', shininess: 10 }), // Left side
            new THREE.MeshPhongMaterial({ color: '#960f0f', specular: '#333333', shininess: 10 }), // Right side
            new THREE.MeshPhongMaterial({ color: '#FFFFFF', specular: '#CCCCCC', shininess: 30 }), // Top
            new THREE.MeshPhongMaterial({ color: '#FFFFFF', specular: '#CCCCCC', shininess: 30 }), // Back
            new THREE.MeshPhongMaterial({ map: bookTexture, specular: '#CCCCCC', shininess: 30 }), // Front
            new THREE.MeshPhongMaterial({ color: '#FFFFFF', specular: '#CCCCCC', shininess: 30 })  // Bottom
        ];
        
        // Array of positions for each book on the shelf
        const bookPositions = [
            [-1.5, 2.5, -0.5],
            [-1.1, 2.5, -0.5],
            [-0.7, 2.5, -0.5],
            [-0.3, 2.5, -0.5],
            [0.1, 2.5, -0.5],
            [0.5, 2.5, -0.5],
            [0.9, 2.5, -0.5],
            [1.3, 2.5, -0.5],
        ];
    
        // Create and add each book
        for (const pos of bookPositions) {
            const book = new THREE.Mesh(bookGeometry, bookMaterials);
            book.position.set(pos[0], pos[1], pos[2]);
            book.castShadow = true;
            book.receiveShadow = true;
            this.addSubObject(book);
        }
    }
    
}

export { Bookshelf };
