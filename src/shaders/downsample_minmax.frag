#version 300 es
precision highp float;

uniform sampler2D u_texture;
out vec2 outRG;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy) * 2;
    ivec2 maxCoord = textureSize(u_texture, 0) - 1;

    vec2 sample00 = texelFetch(u_texture, min(baseCoord + ivec2(0, 0), maxCoord), 0).rg;
    vec2 sample10 = texelFetch(u_texture, min(baseCoord + ivec2(1, 0), maxCoord), 0).rg;
    vec2 sample01 = texelFetch(u_texture, min(baseCoord + ivec2(0, 1), maxCoord), 0).rg;
    vec2 sample11 = texelFetch(u_texture, min(baseCoord + ivec2(1, 1), maxCoord), 0).rg;

    float minVal = min(min(sample00.r, sample01.r), min(sample10.r, sample11.r));
    float maxVal = max(max(sample00.g, sample01.g), max(sample10.g, sample11.g));

    vec2 minmax = vec2(minVal, maxVal);

    outRG = minmax;
}
