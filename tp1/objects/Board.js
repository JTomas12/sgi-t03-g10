import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Simple board object with a vertical frame and beetle silhouette.
 */
class Board extends SceneObject {

    /**
     * Constructs a Board object representing a flat vertical board with a frame and a beetle silhouette.
     * @constructor
     * @param {String} name - name of the object
     * @param {number} width - The width of the board.
     * @param {number} height - The height of the board.
     * @param {number} thickness - The thickness of the board.
     * @param {number} frameThickness - The thickness of the frame.
     * @param {number} x - The x-coordinate of the board's position.
     * @param {number} y - The y-coordinate of the board's position.
     * @param {number} z - The z-coordinate of the board's position.
     */
    constructor(name, width = 2, height = 1.5, thickness = 0.02, frameThickness = 0.05, x = 0, y = 0, z = 0) {
        // Call the constructor of the parent class 'Object'
        super(name, x, y, z);

        this.width = width;
        this.height = height;
        this.thickness = thickness;
        this.frameThickness = frameThickness;

        this.buildBoardWithFrame();
        this.createBeetleSilhouette();
    }

    /**
     * Builds the board (a flat rectangular plane) and its frame.
     */
    buildBoardWithFrame() {
        // Create the board geometry (a thin box)
        const boardGeometry = new THREE.BoxGeometry(this.width, this.height, this.thickness); // Flat rectangle (vertical)
        const boardMaterial = new THREE.MeshPhongMaterial({ color: '#e0e0e0', shininess: 30 }); // Light color

        // Create the mesh for the board
        const boardMesh = new THREE.Mesh(boardGeometry, boardMaterial);

        // Enable shadows for the board
        boardMesh.castShadow = true;
        boardMesh.receiveShadow = true;

        // Add the board to the scene or object
        this.addSubObject(boardMesh);

        // Build the frame around the board
        this.buildFrame();
    }

    /**
     * Builds the frame for the board using four BoxGeometry objects.
     */
    buildFrame() {
        const frameMaterial = new THREE.MeshPhongMaterial({ color: '#8b4513', shininess: 50 }); // Brown color for the frame

        // Top frame (horizontal, above the board)
        const topFrameGeometry = new THREE.BoxGeometry(this.width + this.frameThickness, this.frameThickness, this.thickness);
        const topFrameMesh = new THREE.Mesh(topFrameGeometry, frameMaterial);
        topFrameMesh.position.set(0, (this.height / 2) + (this.frameThickness / 2), 0); // Position above the board
        topFrameMesh.castShadow = true;
        topFrameMesh.receiveShadow = true;
        this.addSubObject(topFrameMesh);

        // Bottom frame (horizontal, below the board)
        const bottomFrameGeometry = new THREE.BoxGeometry(this.width + this.frameThickness, this.frameThickness, this.thickness);
        const bottomFrameMesh = new THREE.Mesh(bottomFrameGeometry, frameMaterial);
        bottomFrameMesh.position.set(0, -(this.height / 2) - (this.frameThickness / 2), 0); // Position below the board
        bottomFrameMesh.castShadow = true;
        bottomFrameMesh.receiveShadow = true;
        this.addSubObject(bottomFrameMesh);

        // Left frame (vertical, left of the board)
        const leftFrameGeometry = new THREE.BoxGeometry(this.frameThickness, this.height + this.frameThickness, this.thickness);
        const leftFrameMesh = new THREE.Mesh(leftFrameGeometry, frameMaterial);
        leftFrameMesh.position.set(-(this.width / 2) - (this.frameThickness / 2), 0, 0); // Position to the left
        leftFrameMesh.castShadow = true;
        leftFrameMesh.receiveShadow = true;
        this.addSubObject(leftFrameMesh);

        // Right frame (vertical, right of the board)
        const rightFrameGeometry = new THREE.BoxGeometry(this.frameThickness, this.height + this.frameThickness, this.thickness);
        const rightFrameMesh = new THREE.Mesh(rightFrameGeometry, frameMaterial);
        rightFrameMesh.position.set((this.width / 2) + (this.frameThickness / 2), 0, 0); // Position to the right
        rightFrameMesh.castShadow = true;
        rightFrameMesh.receiveShadow = true;
        this.addSubObject(rightFrameMesh);
    }

    /**
     * Creates the beetle silhouette using curves and adds it to the board.
     */
    createBeetleSilhouette() {
        let points = [
            [
                new THREE.Vector3(0,-1 ,1),
                new THREE.Vector3(0,0.25,1),
                new THREE.Vector3(1.5,0.25,1),
                new THREE.Vector3(1.5,-1,1),
            ],
            [
                new THREE.Vector3(-1.9,-1,0),
                new THREE.Vector3(-1.5,1,0),
                new THREE.Vector3(0,1,0),
            ],
            [
                new THREE.Vector3(0,1,0),
                new THREE.Vector3(0.4,0.8,0),
                new THREE.Vector3(0.5,0.2,0),
            ],
            [
                new THREE.Vector3(0.5,0.2,0),
                new THREE.Vector3(1.5,0.4,0),
                new THREE.Vector3(1.5,-1,0),
            ]
        ];

        let numberOfSamples = 20;
        const material = new THREE.LineBasicMaterial({ color: 0x000000 });

        // Front and back wheels

        const wheelFrontCurve = new THREE.CubicBezierCurve(points[0][0], points[0][1], points[0][2], points[0][3]);

        const sampledPointsFront = wheelFrontCurve.getPoints(numberOfSamples);

        const geometryFront = new THREE.BufferGeometry().setFromPoints(sampledPointsFront);

        const lineMaterialFront = new THREE.LineBasicMaterial({ color: 0x00ff00 });
        const lineObjFront = new THREE.Line(geometryFront, lineMaterialFront);

        lineObjFront.position.set(0, 0, -0.1);

        const wheelBackCurve = new THREE.CubicBezierCurve(points[0][0], points[0][1], points[0][2], points[0][3]);

        const sampledPointsBack = wheelBackCurve.getPoints(numberOfSamples);

        const geometryBack = new THREE.BufferGeometry().setFromPoints(sampledPointsBack);

        const lineMaterialBack = new THREE.LineBasicMaterial({ color: 0x00ff00 });
        const lineObjBack = new THREE.Line(geometryBack, lineMaterialBack);

        lineObjBack.position.set(-1.8, 0, -0.1);

        // Body of the beetle

        const carBody1Curve = new THREE.QuadraticBezierCurve3(points[1][0], points[1][1], points[1][2]);

        const carBody2Curve = new THREE.QuadraticBezierCurve3(points[2][0], points[2][1], points[2][2]);

        const carBody3Curve = new THREE.QuadraticBezierCurve3(points[3][0], points[3][1], points[3][2]);

        const sampledPointsBody1 = carBody1Curve.getPoints(numberOfSamples);

        const sampledPointsBody2 = carBody2Curve.getPoints(numberOfSamples);

        const sampledPointsBody3 = carBody3Curve.getPoints(numberOfSamples);

        const geometryBody1 = new THREE.BufferGeometry().setFromPoints(sampledPointsBody1);

        const geometryBody2 = new THREE.BufferGeometry().setFromPoints(sampledPointsBody2);

        const geometryBody3 = new THREE.BufferGeometry().setFromPoints(sampledPointsBody3);

        const lineMaterialBody = new THREE.LineBasicMaterial({ color: 0x0000ff });

        const lineObjBody1 = new THREE.Line(geometryBody1, lineMaterialBody);

        const lineObjBody2 = new THREE.Line(geometryBody2, lineMaterialBody);

        const lineObjBody3 = new THREE.Line(geometryBody3, lineMaterialBody);

        lineObjBody1.position.set(0, 0, -0.1);

        lineObjBody2.position.set(0, 0, -0.1);

        lineObjBody3.position.set(0, 0, -0.1);

        // Add lines to the scene
        this.addSubObject(lineObjFront);
        this.addSubObject(lineObjBack);
        this.addSubObject(lineObjBody1);
        this.addSubObject(lineObjBody2);
        this.addSubObject(lineObjBody3);

    }
}

export { Board };
