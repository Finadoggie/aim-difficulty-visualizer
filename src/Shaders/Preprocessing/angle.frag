#version 300 es
precision highp float;

uniform vec2 uLast0Pos;
uniform vec2 uLast1Pos;
out float outFloat;

void main() {
    vec2 v1 = uLast1Pos - uLast0Pos;
    vec2 v2 = gl_FragCoord.xy - uLast0Pos;

    float dot = dot(v1, v2);
    float det = v1.x * v2.y - v1.y * v2.x;

    float angle = abs(atan(det, dot));

    outFloat = angle;
}
