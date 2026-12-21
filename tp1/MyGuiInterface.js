import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
import { MyApp } from './MyApp.js';
import { MyContents } from './MyContents.js';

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
        // add a folder to the gui interface for the box
       // const boxFolder = this.datgui.addFolder( 'Box' );
        // note that we are using a property from the contents object 
/*         boxFolder.add(this.contents, 'boxMeshSize', 0, 10).name("size").onChange( () => { this.contents.rebuildBox() } );
        boxFolder.add(this.contents, 'boxEnabled', true).name("enabled");
        boxFolder.add(this.contents.boxDisplacement, 'x', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'y', -5, 5)
        boxFolder.add(this.contents.boxDisplacement, 'z', -5, 5)
        boxFolder.open() */
        
/*         const data = {  
            'diffuse color': this.contents.diffusePlaneColor,
            'specular color': this.contents.specularPlaneColor,
        }; */

        // adds a folder to the gui interface for the plane
/*         const planeFolder = this.datgui.addFolder( 'Plane' );
        planeFolder.addColor( data, 'diffuse color' ).onChange( (value) => { this.contents.updateDiffusePlaneColor(value) } );
        planeFolder.addColor( data, 'specular color' ).onChange( (value) => { this.contents.updateSpecularPlaneColor(value) } );
        planeFolder.add(this.contents, 'planeShininess', 0, 1000).name("shininess").onChange( (value) => { this.contents.updatePlaneShininess(value) } );
        planeFolder.open(); */

        // adds a folder to the gui interface for the camera
        const cameraFolder = this.datgui.addFolder('Camera')
        cameraFolder.add(this.app, 'activeCameraName', [ 'Perspective', 'Perspective2', 'Left', 'Right', 'Top', 'Front', 'Back' ] ).name("active camera");
        // note that we are using a property from the app 
        cameraFolder.add(this.app.activeCamera.position, 'x', 0, 10).name("x coord")
        cameraFolder.open()

        // adds a folder to the gui interface for the spotlight
        const spotLightFolder = this.datgui.addFolder('SpotLight');
        spotLightFolder.add(this.contents.spotLight.position, 'y', 0, 10).name("y coord").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents.spotLight, 'intensity', 0, 20).name("intensity").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents.spotLight, 'distance', 0, 15).name("distance").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents.spotLight, 'angle', 0, Math.PI / 2).name("angle").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents.spotLight, 'penumbra', 0, 1).name("penumbra").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents.spotLight, 'decay', 0, 2).name("decay").onChange(() => { this.contents.updateSpotLight() });
        spotLightFolder.add(this.contents, 'spotLightHelperEnabled').name("Show Spotlight Helper").onChange(() => {
            this.contents.toggleSpotlightHelper();
        });
        spotLightFolder.open();

        // adds a folder to the gui interface for the ambient light
        const ambientLightFolder = this.datgui.addFolder('Ambient Light');

        // Color control
        ambientLightFolder.addColor(this.contents, 'ambientLightColor').name("Color").onChange((value) => {
            this.contents.updateAmbientLightColor(value);
        });

        // Intensity control
        ambientLightFolder.add(this.contents, 'ambientLightIntensity', 0, 2).name("Intensity").onChange((value) => {
            this.contents.updateAmbientLightIntensity(value);
        });

        ambientLightFolder.open();


        // add a folder to the gui interface for the chairs
        this.sharedNormalizedChairZPosition = 0; // Starts at 0, meaning chair1 is at 1 and chair2 at -1


        const chairFolder = this.datgui.addFolder('Chairs');
        chairFolder.add(this, 'sharedNormalizedChairZPosition', 0, 1).name("Chairs Z Position").onChange((value) => {
            
        this.contents.chair.position.z = 1 + 2 * value;

        this.contents.chair2.position.z = -1 - 2 * value;
        });
        chairFolder.open();

        // add a folder to the gui interface for the visibility
        const objectsFolder = this.datgui.addFolder('Objects Visibility');

        objectsFolder.add(this.contents, 'cakeVisible').name("Show Cake").onChange(() => {
         this.contents.toggleCake();
        });

        objectsFolder.add(this.contents, 'plateVisible').name("Show Plate").onChange(() => {
        this.contents.togglePlate();
        });

        objectsFolder.add(this.contents, 'candleVisible').name("Show Candle").onChange(() => {
        this.contents.toggleCandle();
        });

        objectsFolder.add(this.contents, 'tableVisible').name("Show Table").onChange(() => {
            this.contents.toggleTable();
            });

        objectsFolder.add(this.contents, 'rugVisible').name("Show Rug").onChange(() => {
            this.contents.toggleRug();
        });

        objectsFolder.add(this.contents,'springVisible').name("Show Spring").onChange(() => { this.contents.toggleSpring() });
        objectsFolder.add(this.contents, 'spotlightVisible').name("Show Spotlight").onChange(() => {
            this.contents.toggleSpotlight();
        });




        objectsFolder.open();



    }
}

export { MyGuiInterface };