#version 300 es
precision highp float;

uniform vec2 mouse_pos;
out float outFloat;

void main() {
    float d = distance(mouse_pos, gl_FragCoord.xy);
    outFloat = d;
}
