import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';
import * as THREE from "three";

/**
    This class customizes the gui interface for the app
*/
class MyGuiInterface  {

    /**
     * 
     * @param {MyApp} app The application object 
     */
    constructor(app) {
        this.app = app
        this.datgui =  new GUI();
        this.contents = null
        this.cameraFolder = this.datgui.addFolder("Camera");
        this.wireframeState = false;
    }

    /**
     * Set the contents object
     * @param {MyContents} contents the contents objects 
     */
    setContents(contents) {
        this.contents = contents
    }

    /**
     * Initialize the gui interface
     */
    init() {

        this.setupCameraControls(this.app.activeCamera);
        this.addWireframeToggle();

    
    }

    setupCameraControls(camera) {
        if (!camera) return;

        if (camera instanceof THREE.OrthographicCamera) {
            this.cameraFolder.add(camera, 'left', -100, 100).name("Left");
            this.cameraFolder.add(camera, 'right', -100, 100).name("Right");
            this.cameraFolder.add(camera, 'top', -100, 100).name("Top");
            this.cameraFolder.add(camera, 'bottom', -100, 100).name("Bottom");
        } else if (camera instanceof THREE.PerspectiveCamera) {
            this.cameraFolder.add(camera, 'fov', 1, 180).name("Field of View").onChange((value) => {
                camera.fov = value;
                camera.updateProjectionMatrix();
            });
        }
        this.cameraFolder.add(camera, 'near', 0.1, 1000).name("Near").onChange((value) => {
            camera.near = value;
            camera.updateProjectionMatrix();
        });
        this.cameraFolder.add(camera, 'far', 100, 5000).name("Far").onChange((value) => {
            camera.far = value;
            camera.updateProjectionMatrix();
        });

    }

    addCameras() {
        // Clear existing controls
        const children = [...this.cameraFolder.children].filter(controller => controller.property !== "activeCameraName");
        children.forEach(controller => controller.destroy());
    
        // Re-add all cameras dynamically
        const cameraNames = Object.keys(this.app.cameras);
        console.log ("Camera names: ", cameraNames);
        const activeCameraController = this.cameraFolder.add(this.app, 'activeCameraName', cameraNames).name("Active Camera");
    
        activeCameraController.onChange((selectedCameraName) => {
            const selectedCamera = this.app.cameras[selectedCameraName];
            this.setupCameraControls(selectedCamera);
            this.app.setActiveCamera(selectedCameraName); // Update the active camera
        });
    
        this.setupCameraControls(this.app.activeCamera);
    }

    addWireframeToggle() {
        this.datgui.add(this, 'toggleWireframe').name("Toggle Wireframe");
    }

    toggleWireframe() {
        this.wireframeState = !this.wireframeState; // Toggle the state
    
        this.app.scene.traverse((object) => {
            console.log(object);
            // Ensure the object is a mesh and is not the skybox
            if (object.isMesh && object.material && object.geometry.type !== "PlaneGeometry") {
                if (object.material instanceof THREE.Material) {
                    object.material.wireframe = this.wireframeState;
                } else if (Array.isArray(object.material)) {
                    // Handle multi-material objects
                    object.material.forEach(material => {
                        material.wireframe = this.wireframeState;
                    });
                }
            }
        });
    }
    
    
}

export { MyGuiInterface };