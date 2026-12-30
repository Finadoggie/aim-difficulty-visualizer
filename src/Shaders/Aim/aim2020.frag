#version 300 es
precision highp float;

const float SCALE = 90.0;
const float PI = 3.1415926538;
const float ANGLE_BONUS_BEGIN = PI / 3.0;
const float TIMING_THRESHOLD = 107.0;

uniform sampler2D u_jumpdistance;
uniform sampler2D u_angle;
uniform float deltatime;
uniform float previous_jumpdistance;
uniform float previous_deltatime;
out float outFloat;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy);

    float jumpdist = texelFetch(u_jumpdistance, baseCoord, 0).r;
    float angle = texelFetch(u_angle, baseCoord, 0).r;

    float angleBonus = sqrt(
            pow(sin(max(angle - ANGLE_BONUS_BEGIN, 0.0)), 2.0)
                * max(jumpdist - SCALE, 0.0)
                * max(previous_jumpdistance - SCALE, 0.0));

    float result = 1.5 * pow(max(0.0, angleBonus), 0.99) / max(TIMING_THRESHOLD, previous_deltatime);

    float jumpdistexp = pow(jumpdist, 0.99);

    float valWithBonus = result + (jumpdistexp / max(deltatime, TIMING_THRESHOLD));
    float valWithoutBonus = jumpdist / deltatime;

    float value = max(valWithBonus, valWithoutBonus);

    outFloat = value;
}
