import './style.css';
import * as twgl from 'twgl.js';

import { MouseStep } from './RenderSteps/MouseStep.ts';
import { ConvertToRG32FStep } from './RenderSteps/ConvertToRG32FStep.ts';
import { MinMaxStep } from './RenderSteps/MinMaxStep.ts';
import { ColorStep } from './RenderSteps/ColorStep.ts';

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

const mouseStep = new MouseStep(gl, unitQuadBufferInfo);
const convertToRG32FStep = new ConvertToRG32FStep(gl, unitQuadBufferInfo);
const minMaxStep = new MinMaxStep(gl, unitQuadBufferInfo, width, height);
const colorStep = new ColorStep(gl, unitQuadBufferInfo);

let mousePos = [ 0, 0 ];
document.addEventListener('mousemove', (event: MouseEvent) => {
  mousePos = GetMousePos(canvas, event);
});

const luts = CreateLUTs(gl);
let current_lut_index = 0;
let current_lut = luts[0];
canvas.addEventListener('click', () => {
  current_lut_index++;
  current_lut_index %= luts.length;
  current_lut = luts[current_lut_index];
})

let auto: boolean = false;
document.getElementById("autoToggle").addEventListener("click", () => { auto = !auto; });

const debugEl = document.getElementById("debug");

function render(time: number) {
  time /= 500;

  let mousePosVal: number[];
  if (auto) {
    mousePosVal = [Math.sin(time / 2) * 256 + 256, Math.sin(time) * 192 + 192];
  } else {
    mousePosVal = mousePos;
  }

  const mouse = mouseStep.Compute(mousePosVal);
  const rg32f = convertToRG32FStep.Compute(mouse);
  const minMax = minMaxStep.Compute(rg32f);
  colorStep.Compute(mouse, current_lut, minMax);

  // debug
  twgl.bindFramebufferInfo(gl, minMax);
  let p = new Float32Array(2);
  gl.readPixels(0, 0, 1, 1, gl.RG, gl.FLOAT, p);

  const minVal = Math.round(p[0] * 100) / 100;
  const maxVal = Math.round(p[1] * 100) / 100;

  debugEl.innerHTML = `min: ${minVal}<br>max: ${maxVal}`;

  requestAnimationFrame(render);
}
requestAnimationFrame(render);
