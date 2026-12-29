import './style.css';
import * as twgl from 'twgl.js';

import vs from './shaders/default.vert?raw';
import mousefs from './shaders/mouse.frag?raw';
import colorfs from './shaders/color.frag?raw';

import { HitCircle } from './HitCircle';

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

const mouseProgramInfo = twgl.createProgramInfo(gl, [vs, mousefs]);
const colorProgramInfo = twgl.createProgramInfo(gl, [vs, colorfs]);

const arrays = {
  position: [-1, -1, 0, 1, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0],
};
const bufferInfo = twgl.createBufferInfoFromArrays(gl, arrays);

let mousePos = [ 0, 0 ];

function getMousePos(canvas: HTMLCanvasElement, event: MouseEvent) {
  const rect = canvas.getBoundingClientRect();

  // Calculate scale factors in case CSS size differs from internal resolution
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  return [
    (event.clientX - rect.left) * scaleX,
    (rect.bottom - event.clientY) * scaleY,
  ];
}

canvas.addEventListener('mousemove', (event: MouseEvent) => {
  mousePos = getMousePos(canvas, event);
});

const fb_attachments = [
  {
    internalFormat: gl.R32F,
    format: gl.RED,
    type: gl.FLOAT,
    min: gl.NEAREST,
    mag: gl.NEAREST,
    wrap: gl.CLAMP_TO_EDGE,
  },
];

const fb1 = twgl.createFramebufferInfo(gl, fb_attachments);
const fb2 = twgl.createFramebufferInfo(gl, fb_attachments);

function render(time) {
  canvas.width = width;
  canvas.height = height;

  gl.viewport(0, 0, canvas.width, canvas.height);
  twgl.bindFramebufferInfo(gl, fb1);
  const mouseUniforms = {
    mouse_pos: mousePos
  };

  gl.useProgram(mouseProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, mouseProgramInfo, bufferInfo);
  twgl.setUniforms(mouseProgramInfo, mouseUniforms);
  twgl.drawBufferInfo(gl, bufferInfo);

  twgl.bindFramebufferInfo(gl);
  const uniforms = {
    u_texture: fb1.attachments[0],
    min_value: 0,
    max_value: 640,
  };

  gl.useProgram(colorProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, colorProgramInfo, bufferInfo);
  twgl.setUniforms(colorProgramInfo, uniforms);
  twgl.drawBufferInfo(gl, bufferInfo);

  requestAnimationFrame(render);
}
requestAnimationFrame(render);
