import * as THREE from 'three';

class ObjectSelector {

    /**
     * Constructor for the ObjectSelector class
     * @param {THREE.Scene} scene - The Three.js scene
     * @param {THREE.Camera} camera - The camera used for raycasting
     * @param {HTMLElement} domElement - The renderer's DOM element
     */
    constructor(scene, camera, domElement) {
        
        this.scene = scene;
        this.camera= camera;
        this.domElement = domElement;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.selectedCallback = null;

        // Bind mouse click event
        this.domElement.addEventListener('click', (event) => this.onMouseClick(event));
    }

    /**
     * Register a callback to handle object selection
     * @param {Function} callback - The callback function to execute on object selection
     */
    onObjectSelected(callback) {
        this.selectedCallback = callback;
    }

    /**
     * Handle mouse click events and perform raycasting
     * @param {MouseEvent} event
     */
    onMouseClick(event) {
        // Calculate mouse position in normalized device coordinates
        const rect = this.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        // Perform raycasting
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);

        if (intersects.length > 0) {
            const selectedObject = intersects[0].object;
            if (selectedObject.onClick) {
                selectedObject.onClick(); // Call the onClick method
            } else if (this.selectedCallback) {
                this.selectedCallback(selectedObject); // Trigger the callback if defined
            }
        }
    }
}

export { ObjectSelector };
