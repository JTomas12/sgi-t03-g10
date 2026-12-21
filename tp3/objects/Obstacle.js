import * as THREE from "three";
import { SceneObject } from "./SceneObject.js";

const pulsatingVertexShader = `
uniform float time;
uniform float pulseFactor;
uniform float heightScale; // For cylinder only
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vNormal = normalize(normalMatrix * normal);
    
    // Calculate pulsating scale, keeping original y for cylinder
    float scaleXZ = 1.0 + sin(time * 2.0) * pulseFactor;
    vec3 newPosition = position * vec3(scaleXZ, heightScale, scaleXZ);
    
    vPosition = (modelMatrix * vec4(newPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
`;

const pulsatingFragmentShader = `
uniform vec3 color;
uniform float time;
uniform float emissiveIntensity;
uniform float opacity;

varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    // Calculate pulsating emission
    float pulsingEmission = emissiveIntensity * (0.5 + sin(time * 3.0) * 0.3);
    
    // Calculate final color with emission
    vec3 finalColor = color + (color * pulsingEmission);
    
    // Calculate pulsating opacity
    float finalOpacity = opacity * (0.8 + sin(time * 2.0) * 0.2);
    
    gl_FragColor = vec4(finalColor, finalOpacity);
}
`;

class Obstacle extends SceneObject {
  constructor(name, x, y, z) {
    super(name, x, y, z);
    this.radius = 0.5;
    this.rotationSpeed = 0.02;
    this.floatAmplitude = 0.1;
    this.floatSpeed = 0.005;
    this.initialY = y;
    this.time = 0;
    this.active = true;
    this.cooldown = false;
    this.cooldownTime = 2000;

    this.buildObstacle();
    this.collisionSphere = new THREE.Sphere(this.position, this.radius);
  }

  buildObstacle() {
    const geometry = new THREE.CylinderGeometry(
      this.radius,
      this.radius,
      5,
      32
    );

    // Create shader material
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(0xff0000) },
        pulseFactor: { value: 0.3 },
        heightScale: { value: 1.0 }, // Keep height scale at 1.0 since we want to pulse only the radius
        emissiveIntensity: { value: 0.5 },
        opacity: { value: 1.0 },
      },
      vertexShader: pulsatingVertexShader,
      fragmentShader: pulsatingFragmentShader,
      transparent: true,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.addSubObject(this.mesh);
  }

  update() {
    if (!this.active) return;

    // Update shader uniforms for pulsating effect
    if (this.mesh?.material.uniforms) {
      this.mesh.material.uniforms.time.value += 0.016;
    }

    // Regular updates
    this.rotation.y += this.rotationSpeed;
    this.time += 0.016;
    this.position.y = this.initialY + Math.sin(this.time) * this.floatAmplitude;

    // Update collision sphere position
    if (this.collisionSphere) {
      this.collisionSphere.center.copy(this.position);
    }
  }

  checkCollision(balloon) {
    if (!this.active || !balloon || this.cooldown) return false;

    // Update collision sphere position
    this.collisionSphere.center.copy(this.position);

    // Create a sphere for the balloon
    const balloonSphere = new THREE.Sphere(
      balloon.position,
      balloon.size // Using the balloon's size as its collision radius
    );

    // Check for sphere intersection
    const collision = this.collisionSphere.intersectsSphere(balloonSphere);

    if (collision) {
      // Start cooldown
      this.cooldown = true;
      setTimeout(() => {
        this.cooldown = false;
      }, this.cooldownTime);
    }

    return collision;
  }

  collect() {
    // For obstacles, we don't want to collect them, just trigger the effect
    this.createCollisionEffect();
  }

  createCollisionEffect() {
    // Create a flash effect
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(this.radius * 2, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0.5,
      })
    );

    flash.position.copy(this.position);
    this.parent?.add(flash);

    // Animate the flash
    let opacity = 0.5;
    const animate = () => {
      opacity -= 0.05;
      flash.material.opacity = opacity;

      if (opacity > 0) {
        requestAnimationFrame(animate);
      } else {
        this.parent?.remove(flash);
      }
    };

    animate();
  }

  reset() {
    this.active = true;
    this.visible = true;
  }
}

export { Obstacle };
