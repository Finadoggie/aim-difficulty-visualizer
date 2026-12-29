#version 300 es
precision highp float;

#define PI 3.1415926538
#define RECIPROCAL_255 0.00392156862

uniform sampler2D u_texture;
uniform sampler2D u_lut;
uniform float min_value;
uniform float max_value;
out vec4 outColor;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy);
    float value = clamp((texelFetch(u_texture, baseCoord, 0).r - min_value) / (max_value - min_value), 0.0, 1.0);

    vec2 uv = vec2(value, 0.5);

    outColor = texture(u_lut, uv);
}
