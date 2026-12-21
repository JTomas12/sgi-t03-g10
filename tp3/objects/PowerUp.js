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

class PowerUp extends SceneObject {
  constructor(name, x, y, z) {
    super(name, x, y, z);
    this.radius = 0.5;
    this.rotationSpeed = 0.02;
    this.floatAmplitude = 0.2;
    this.floatSpeed = 0.003;
    this.initialY = y;
    this.time = 0;
    this.active = true;

    this.buildPowerUp();
    this.collisionSphere = new THREE.Sphere(this.position, this.radius);
  }

  buildPowerUp() {
    const geometry = new THREE.OctahedronGeometry(this.radius, 0);

    // Create shader material
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color(0xffff00) },
        pulseFactor: { value: 0.4 },
        heightScale: { value: 1.0 },
        emissiveIntensity: { value: 0.5 },
        opacity: { value: 0.8 },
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
    if (!this.active || !balloon) return false;

    // Update collision sphere position
    this.collisionSphere.center.copy(this.position);

    // Create a sphere for the balloon (using balloon's position and size)
    const balloonSphere = new THREE.Sphere(
      balloon.position,
      balloon.size // Using the balloon's size as its collision radius
    );

    // Check for sphere intersection
    return this.collisionSphere.intersectsSphere(balloonSphere);
  }

  collect() {
    this.active = false;
    this.visible = false;

    // Create collection effect
    this.createCollectionEffect();
  }

  createCollectionEffect() {
    // Optional: Add particle effect or animation when collected
    const particles = new THREE.Group();
    const particleCount = 10;

    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xffff00,
          transparent: true,
          opacity: 0.8,
        })
      );

      // Random position around collection point
      particle.position.set(
        this.position.x + (Math.random() - 0.5),
        this.position.y + (Math.random() - 0.5),
        this.position.z + (Math.random() - 0.5)
      );

      particles.add(particle);
    }

    this.parent?.add(particles);

    // Remove particles after animation
    setTimeout(() => {
      this.parent?.remove(particles);
    }, 1000);
  }

  reset() {
    this.active = true;
    this.visible = true;
  }
}

export { PowerUp };
