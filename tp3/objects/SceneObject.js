import * as THREE from 'three';

class SceneObject extends THREE.Group {

    /**
     * Constructs a base object that can be built upon.
     * @constructor
     * @param {String} name - the name of the object.
     * @param {number} x - The x-coordinate of the object's position.
     * @param {number} y - The y-coordinate of the object's position.
     * @param {number} z - The z-coordinate of the object's position.
     */
    constructor(name, x = 0, y = 0, z = 0) {
        // Call the constructor of THREE.Group
        super();

        // Set the name of the object
        this.name = name;

        // Set the initial position
        this.position.set(x, y, z);
    }

    /**
     * Add a sub-object to this object.
     * @method
     * @param {THREE.Object3D} object - The sub-object to add.
     */
    addSubObject(object) {
        this.add(object);
    }

    /**
     * Add the object to the scene.
     * @method
     * @param {THREE.Scene} scene - The scene to which the object will be added.
     */
    addToScene(scene) {
        scene.add(this);
    }

    removeFromScene(scene) {
        scene.remove(this);
    }

    /**
     * Update the position of the object.
     * @method
     * @param {number} x - The x-coordinate of the new position.
     * @param {number} y - The y-coordinate of the new position.
     * @param {number} z - The z-coordinate of the new position.
     */
    updatePosition(x, y, z) {
        this.position.set(x, y, z);
    }

    /**
     * Update the scale of the object.
     * @method
     * @param {number} x - The new scale along the x-axis.
     * @param {number} y - The new scale along the y-axis.
     * @param {number} z - The new scale along the z-axis.
     */
    updateScale(x, y, z) {
        this.scale.set(x, y, z);
    }
}

export { SceneObject };
