import * as THREE from 'three';

/**
 * @class
 * @classdesc Reflector object that reflects the scene.
 */

class Reflector extends THREE.Mesh {
    /**
     * Constructs a Reflector object.
     * @constructor
     * @param {THREE.Geometry} geometry - The geometry of the reflector.
     * @param {Object} options - The options for the reflector.
     */
    
    constructor(geometry, options = {}) {
        const textureWidth = options.textureWidth || 512;
        const textureHeight = options.textureHeight || 512;
        const clipBias = options.clipBias || 0.0;
        const color = options.color || 0x7F7F7F;

        const reflectorPlane = new THREE.Plane();
        const normal = new THREE.Vector3();
        const reflectorWorldPosition = new THREE.Vector3();
        const cameraWorldPosition = new THREE.Vector3();
        const rotationMatrix = new THREE.Matrix4();
        const lookAtPosition = new THREE.Vector3(0, 0, -1);
        const clipPlane = new THREE.Vector4();

        const view = new THREE.Vector3();
        const target = new THREE.Vector3();
        const q = new THREE.Vector4();

        const textureMatrix = new THREE.Matrix4();
        const virtualCamera = new THREE.PerspectiveCamera();

        const renderTarget = new THREE.WebGLRenderTarget(textureWidth, textureHeight, {
            samples: 4,
            type: THREE.HalfFloatType,
        });

        const material = new THREE.ShaderMaterial({
            uniforms: {
                color: { value: new THREE.Color(color) },
                tDiffuse: { value: null },
                textureMatrix: { value: textureMatrix }
            },
            vertexShader: `
                uniform mat4 textureMatrix;
                varying vec4 vUv;

                void main() {
                    vUv = textureMatrix * vec4(position, 1.0);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 color;
                uniform sampler2D tDiffuse;
                varying vec4 vUv;

                void main() {
                    vec4 base = texture2DProj(tDiffuse, vUv);
                    gl_FragColor = vec4(mix(base.rgb, color, 0.5), 1.0);
                }
            `
        });

        super(geometry, material);

        this.type = 'Reflector';

        Object.defineProperty(this, 'isReflector', { value: true });

        this.onBeforeRender = function(renderer, scene, camera) {
            reflectorWorldPosition.setFromMatrixPosition(this.matrixWorld);
            cameraWorldPosition.setFromMatrixPosition(camera.matrixWorld);

            rotationMatrix.extractRotation(this.matrixWorld);

            normal.set(0, 0, 1);
            normal.applyMatrix4(rotationMatrix);

            view.subVectors(reflectorWorldPosition, cameraWorldPosition);

            if (view.dot(normal) > 0) return;

            view.reflect(normal).negate();
            view.add(reflectorWorldPosition);

            rotationMatrix.extractRotation(camera.matrixWorld);

            lookAtPosition.set(0, 0, -1);
            lookAtPosition.applyMatrix4(rotationMatrix);
            lookAtPosition.add(cameraWorldPosition);

            target.subVectors(reflectorWorldPosition, lookAtPosition);
            target.reflect(normal).negate();
            target.add(reflectorWorldPosition);

            virtualCamera.position.copy(view);
            virtualCamera.up.set(0, 1, 0);
            virtualCamera.up.applyMatrix4(rotationMatrix);
            virtualCamera.up.reflect(normal);
            virtualCamera.lookAt(target);

            virtualCamera.far = camera.far;
            virtualCamera.near = camera.near;
            virtualCamera.aspect = camera.aspect;
            virtualCamera.fov = camera.fov;
            virtualCamera.updateProjectionMatrix();

            // Update the texture matrix
            textureMatrix.set(
                0.5, 0.0, 0.0, 0.5,
                0.0, 0.5, 0.0, 0.5,
                0.0, 0.0, 0.5, 0.5,
                0.0, 0.0, 0.0, 1.0
            );

            textureMatrix.multiply(virtualCamera.projectionMatrix);
            textureMatrix.multiply(virtualCamera.matrixWorldInverse);
            textureMatrix.multiply(this.matrixWorld);

            // Render
            const currentRenderTarget = renderer.getRenderTarget();
            const currentXrEnabled = renderer.xr.enabled;
            const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;

            renderer.xr.enabled = false;
            renderer.shadowMap.autoUpdate = false;

            renderer.setRenderTarget(renderTarget);
            renderer.state.buffers.depth.setMask(true);

            if (renderer.autoClear === false) renderer.clear();
            renderer.render(scene, virtualCamera);

            renderer.xr.enabled = currentXrEnabled;
            renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
            renderer.setRenderTarget(currentRenderTarget);

            // Restore viewport
            const viewport = camera.viewport;
            if (viewport !== undefined) {
                renderer.state.viewport(viewport);
            }

            this.material.uniforms.tDiffuse.value = renderTarget.texture;
        };
    }
}

export { Reflector }; 