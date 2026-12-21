uniform vec3 color;
uniform float opacity;

varying vec3 vNormal;
varying vec2 vUv;

void main() {
    // Basic lighting calculation
    vec3 light = normalize(vec3(1.0, 1.0, 1.0));
    float intensity = max(0.0, dot(vNormal, light));
    
    // Final color with lighting
    vec3 finalColor = color * (0.3 + 0.7 * intensity);
    
    gl_FragColor = vec4(finalColor, opacity);
} 