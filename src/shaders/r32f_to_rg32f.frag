#version 300 es
precision highp float;

uniform sampler2D u_texture;
out vec2 outRG;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy);
    float value = texelFetch(u_texture, baseCoord, 0).r;

    outRG = vec2(value);
}
