import * as THREE from 'three';
import { SceneObject } from './SceneObject.js';

/**
 * @class
 * @classdesc Representation of the fireworks.
 * @extends SceneObject
 */
class Firework extends SceneObject {
    /**
     * Constructs fireworks using a particle system.
     * @constructor
     * * @param {String} scene - Scene.
     * @param {String} name - The name of the tree object.
     * @param {number} x - The x-coordinate of the tree's position.
     * @param {number} y - The y-coordinate of the tree's position.
     * @param {number} z - The z-coordinate of the tree's position.
     * @param {String} color - The color of the fireworks.
     */
    constructor(
        scene,
        name,
        x,
        y,
        z,
        color
    ) {
        // Call the parent class constructor
        super(name, x, y, z);

        this.scene = scene;
        this.color = color;
        this.positions = new THREE.Vector3(x, y, z);

        this.particles = []; // Array to hold particles
        this.gravity = new THREE.Vector3(0, -9.8, 0);
        this.exploded = false;

        this.particleMaterial = new THREE.PointsMaterial({
            size: 0.2,
            transparent: true,
            opacity: 1.0,
            vertexColors: true,
        });

        // Initialize the firework launch particle
        this.initLaunchParticle();
    }

    /**
     * Initialize the launch particle
     */
    initLaunchParticle() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array([
            this.positions.x,
            this.positions.y,
            this.positions.z
        ]);
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const colors = new Float32Array([this.color.r, this.color.g, this.color.b]);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.launchParticle = new THREE.Points(geometry, this.particleMaterial);
        this.scene.add(this.launchParticle);

        this.launchVelocity = new THREE.Vector3(
            Math.random() * 2 - 1,
            Math.random() * 5 + 10,
            Math.random() * 2 - 1
        );
    }

    /**
     * Explode the firework into smaller particles
     */
    explode() {
        this.scene.remove(this.launchParticle);

        const particleCount = 1000;
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        const velocities = [];

        for (let i = 0; i < particleCount; i++){
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 10 + 5;
            const velocity = new THREE.Vector3(
                Math.cos(angle) * speed,
                Math.random() * speed,
                Math.sin(angle) * speed
            );

            positions.push(this.positions.x, this.positions.y, this.positions.z);
            colors.push(this.color.r, this.color.g, this.color.b);
            velocities.push(velocity);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));

        this.explosionParticles = new THREE.Points(geometry, this.particleMaterial);
        this.scene.add(this.explosionParticles);

        this.explosionVelocities = velocities;
    }

    /**
     * Update the firework state
     * @param {Number} delta Time since last frame
     */

    update(delta) {
        if (!this.exploded){
            // Update launch particle
            const position = this.launchParticle.geometry.attributes.position.array;
            position[0] += this.launchVelocity.x * delta;
            position[1] += this.launchVelocity.y * delta;
            position[2] += this.launchVelocity.z * delta;

            this.launchVelocity.add(this.gravity.clone().multiplyScalar(delta));

            // Check if it should explode
            if (this.launchVelocity.y < 0){
                this.explode();
                this.exploded = true;
            }
        }
        else{
            // Update explosion particles
            const positions = this.explosionParticles.geometry.attributes.position.array;

            for (let i = 0; i < this.explosionVelocities.length; i++) {
                const index = i * 3;
                const velocity = this.explosionVelocities[i];
                positions[index] += velocity.x * delta;
                positions[index + 1] += velocity.y * delta;
                positions[index + 2] += velocity.z * delta;

                velocity.add(this.gravity.clone().multiplyScalar(delta));
            }

            this.explosionParticles.geometry.attributes.position.needsUpdate = true;
        }
    }

}

export { Firework };
