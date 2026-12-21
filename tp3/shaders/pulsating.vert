uniform float time;
uniform float pulseFrequency;
uniform float pulseAmplitude;

varying vec3 vNormal;
varying vec2 vUv;

void main() {
    vNormal = normal;
    vUv = uv;
    
    // Calculate pulsating scale factor
    float scale = 1.0 + pulseAmplitude * sin(time * pulseFrequency);
    
    // Apply pulsating effect while preserving original position
    vec3 newPosition = position * scale;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
} 