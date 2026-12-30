#version 300 es
precision highp float;

uniform vec2 uLast0Pos;
uniform float uCircleSize;
out float outFloat;

void main() {
    float radius = (54.4 - 4.48 * uCircleSize) * 1.00041;
    float scalingFactor = 50.0 / radius;
    float d = distance(uLast0Pos, gl_FragCoord.xy) * scalingFactor;

    outFloat = d;
}
