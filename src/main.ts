import './style.css';
import * as twgl from 'twgl.js';

import { JumpDistanceStep } from './RenderSteps/Preprocessing/JumpDistanceStep.ts';
import { AngleStep } from './RenderSteps/Preprocessing/AngleStep.ts';

import { Aim2020Step } from './RenderSteps/Aim/Aim2020Step.ts';

import { ConvertToRG32FStep } from './RenderSteps/Final/ConvertToRG32FStep.ts';
import { MinMaxStep } from './RenderSteps/Final/MinMaxStep.ts';
import { ColorStep } from './RenderSteps/Final/ColorStep.ts';

import { HitCircle } from './Utils/HitCircle.ts';
import { GetMousePos } from './Utils/mouse.ts';
import { CreateLUTs } from './Utils/luts.ts';

const width: number = 512;
const height: number = 384;

const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = width;
canvas.height = height;

const gl = canvas.getContext("webgl2");
if (!gl) {
  throw new Error("webgl not supported");
}
const ext = gl.getExtension('EXT_color_buffer_float');
if (!ext) {
  throw new Error('Rendering to R32F is not supported on this device');
}

var unitQuadBufferInfo = twgl.primitives.createXYQuadBufferInfo(gl);

const jumpDistanceStep = new JumpDistanceStep(gl, unitQuadBufferInfo);
const angleStep = new AngleStep(gl, unitQuadBufferInfo);

const aim2020Step = new Aim2020Step(gl, unitQuadBufferInfo);

const convertToRG32FStep = new ConvertToRG32FStep(gl, unitQuadBufferInfo);
const minMaxStep = new MinMaxStep(gl, unitQuadBufferInfo, width, height);
const colorStep = new ColorStep(gl, unitQuadBufferInfo);

const luts = CreateLUTs(gl);
let current_lut_index = 0;
let current_lut = luts[0];
canvas.addEventListener('click', () => {
  current_lut_index++;
  current_lut_index %= luts.length;
  current_lut = luts[current_lut_index];
})

const DELTATIME = 150;
const CIRCLE_SIZE = 4;
let hitcircles = [
  new HitCircle(306, 278, DELTATIME),
  new HitCircle(206, 278, DELTATIME),
  new HitCircle(156, 192, DELTATIME),
  new HitCircle(206, 106, DELTATIME),
  new HitCircle(306, 106, DELTATIME),
  new HitCircle(356, 192, DELTATIME),
];

const debugEl = document.getElementById("debug");

const distance = (v1, v2) => {
  const dx = v2[0] - v1[0];
  const dy = v2[1] - v1[1];

  const radius = (54.4 - 4.48 * CIRCLE_SIZE) * 1.00041;
  const scalingFactor = 50 / radius;

  return Math.sqrt(dx * dx + dy * dy) * scalingFactor;
};

function renderValueFB(value: twgl.FramebufferInfo): void {
  const rg32f = convertToRG32FStep.Compute(value);
  const minMax = minMaxStep.Compute(rg32f);
  colorStep.Compute(value, current_lut, minMax);

  // debug
  twgl.bindFramebufferInfo(gl, minMax);
  let p = new Float32Array(2);
  gl.readPixels(0, 0, 1, 1, gl.RG, gl.FLOAT, p);

  const minVal = Math.round(p[0] * 100) / 100;
  const maxVal = Math.round(p[1] * 100) / 100;

  debugEl.innerHTML = `min: ${minVal}<br>max: ${maxVal}`;
}

function render() {
  const last0 = hitcircles[hitcircles.length - 1];
  const last1 = hitcircles[hitcircles.length - 2];

  // Preprocessing: get the dho properties that are used in evals
  const jumpDist = jumpDistanceStep.Compute(last0, CIRCLE_SIZE);
  const angle = angleStep.Compute(last0, last1);

  const prevJumpDist = distance(last0.GetPosition(), last1.GetPosition());

  // Actual difficulty calculations
  const value = aim2020Step.Compute(jumpDist, angle, DELTATIME, prevJumpDist, DELTATIME)

  // Postprocessing: convert the final value framebuffer into something that can be displayed
  renderValueFB(value);

  requestAnimationFrame(render);
}
requestAnimationFrame(render);
