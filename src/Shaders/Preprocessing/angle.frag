#version 300 es
precision highp float;

uniform vec2 last0_pos;
uniform vec2 last1_pos;
out float outFloat;

void main() {
    vec2 v1 = last1_pos - last0_pos;
    vec2 v2 = gl_FragCoord.xy - last0_pos;

    float dot = dot(v1, v2);
    float det = v1.x * v2.y - v1.y * v2.x;

    float angle = abs(atan(det, dot));

    outFloat = angle;
}
