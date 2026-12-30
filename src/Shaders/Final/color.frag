#version 300 es
precision highp float;

const float PI = 3.1415926538;
const float RECIPROCAL_255 = 0.00392156862;
const float EPSILON = 1e-2;

uniform sampler2D uTexture;
uniform sampler2D uLUT;
uniform sampler2D uMinMax;
out vec4 outColor;

void main() {
    vec2 minMax = texelFetch(uMinMax, ivec2(0, 0), 0).rg;

    float minValue = minMax.r;
    float maxValue = minMax.g;

    ivec2 baseCoord = ivec2(gl_FragCoord.xy);
    float value = clamp((texelFetch(uTexture, baseCoord, 0).r - minValue) / (maxValue - minValue), 0.0 + EPSILON, 1.0 - EPSILON);

    vec2 uv = vec2(value, 0.5);

    outColor = texture(uLUT, uv);
}
