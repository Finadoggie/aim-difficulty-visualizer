#version 300 es
precision highp float;

#define PI 3.1415926538
#define RECIPROCAL_255 0.00392156862

uniform sampler2D u_texture;
uniform float min_value;
uniform float max_value;
out vec4 outColor;

// Stole from https://stackoverflow.com/a/76760561
vec3 flir_ironbow(float x) {
    x = clamp(x, 0.0, 1.0) * 433.0;
    float r = (4.18485e-6 * x * x * x - 0.00532377 * x * x + 2.19321 * x - 39.1125) * RECIPROCAL_255;
    float g = (1.28826e-10 * x * x * x * x * x - 1.64251e-7 * x * x * x * x + 6.73208e-5 * x * x * x - 0.00808127 * x * x + 0.280643 * x - 1.61706) * RECIPROCAL_255;
    float b = (9.48804e-12 * x * x * x * x * x - 1.05015e-8 * x * x * x * x + 4.19544e-5 * x * x * x - 0.0232532 * x * x + 3.24907 * x + 30.466) * RECIPROCAL_255;

    return vec3(r, g, b);
}

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy);
    float value = (texelFetch(u_texture, baseCoord, 0).r - min_value) / (max_value - min_value);

    outColor = vec4(flir_ironbow(value).rgb, 1.0);
}
