#version 300 es
precision highp float;

const float SCALE = 90.0;
const float PI = 3.1415926538;
const float ANGLE_BONUS_BEGIN = PI / 3.0;
const float TIMING_THRESHOLD = 107.0;

uniform sampler2D uCurrJumpDistance;
uniform sampler2D uCurrAngle;
uniform float uCurrDeltaTime;
uniform float uPrevJumpDistance;
uniform float uPrevDeltaTime;
out float outFloat;

void main() {
    ivec2 baseCoord = ivec2(gl_FragCoord.xy);

    float currJumpDistance = texelFetch(uCurrJumpDistance, baseCoord, 0).r;
    float angle = texelFetch(uCurrAngle, baseCoord, 0).r;

    float angleBonus = sqrt(
            pow(sin(max(angle - ANGLE_BONUS_BEGIN, 0.0)), 2.0)
                * max(currJumpDistance - SCALE, 0.0)
                * max(uPrevJumpDistance - SCALE, 0.0));

    float result = 1.5 * pow(max(0.0, angleBonus), 0.99) / max(TIMING_THRESHOLD, uPrevDeltaTime);

    float jumpDistanceExp = pow(currJumpDistance, 0.99);

    float valWithBonus = result + (jumpDistanceExp / max(uCurrDeltaTime, TIMING_THRESHOLD));
    float valWithoutBonus = jumpDistanceExp / uCurrDeltaTime;

    float value = max(valWithBonus, valWithoutBonus);

    outFloat = value;
}
