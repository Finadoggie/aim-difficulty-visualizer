#version 300 es
precision highp float;

uniform sampler2D uTexture;
out vec2 outRG;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy) * 2;
    ivec2 maxCoord = textureSize(uTexture, 0) - 1;

    vec2 sample00 = texelFetch(uTexture, min(baseCoord + ivec2(0, 0), maxCoord), 0).rg;
    vec2 sample10 = texelFetch(uTexture, min(baseCoord + ivec2(1, 0), maxCoord), 0).rg;
    vec2 sample01 = texelFetch(uTexture, min(baseCoord + ivec2(0, 1), maxCoord), 0).rg;
    vec2 sample11 = texelFetch(uTexture, min(baseCoord + ivec2(1, 1), maxCoord), 0).rg;

    float minVal = min(min(sample00.r, sample01.r), min(sample10.r, sample11.r));
    float maxVal = max(max(sample00.g, sample01.g), max(sample10.g, sample11.g));

    vec2 minmax = vec2(minVal, maxVal);

    outRG = minmax;
}
