import './style.css';
import * as twgl from 'twgl.js';

import vs from './shaders/default.vert?raw';
import mousefs from './shaders/mouse.frag?raw';
import colorfs from './shaders/color.frag?raw';
import R32FtoRG32Ffs from './shaders/r32f_to_rg32f.frag?raw';
import downsample_minmaxfs from './shaders/downsample_minmax.frag?raw';

import { IRONBOW_LUT, RAINBOW_LUT, RAINBOW_HC_LUT } from './luts.ts';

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
const R32FtoRG32FProgramInfo = twgl.createProgramInfo(gl, [vs, R32FtoRG32Ffs]);
const minmaxProgramInfo = twgl.createProgramInfo(gl, [vs, downsample_minmaxfs]);

var unitQuadBufferInfo = twgl.primitives.createXYQuadBufferInfo(gl);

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

const lut_textures = twgl.createTextures(gl, {
  ironbow: { src: IRONBOW_LUT, mag: gl.LINEAR, min: gl.LINEAR, height: 1, format: gl.RGBA },
  rainbow: { src: RAINBOW_LUT, mag: gl.LINEAR, min: gl.LINEAR, height: 1, format: gl.RGBA },
  rainbow_hc: { src: RAINBOW_HC_LUT, mag: gl.LINEAR, min: gl.LINEAR, height: 1, format: gl.RGBA },
});

const luts = [
  lut_textures.ironbow,
  lut_textures.rainbow,
  lut_textures.rainbow_hc
];

let current_lut_index = 0;
let current_lut = luts[0];
canvas.addEventListener('click', (event) => {
  current_lut_index++;
  current_lut_index %= luts.length;
  current_lut = luts[current_lut_index];
})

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

function convertR32FtoRG32F(inputTexture: WebGLTexture): WebGLTexture {
  const fbi = twgl.createFramebufferInfo(gl, [
    {
      internalFormat: gl.RG32F,
      format: gl.RG,
      type: gl.FLOAT,
      min: gl.NEAREST,
      mag: gl.NEAREST,
      wrap: gl.CLAMP_TO_EDGE,
    },
  ], width, height);

  var uniforms = {
    u_texture: inputTexture,
  };

  gl.useProgram(R32FtoRG32FProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, R32FtoRG32FProgramInfo, unitQuadBufferInfo);

  twgl.bindFramebufferInfo(gl, fbi);
  twgl.setUniforms(R32FtoRG32FProgramInfo, uniforms);
  twgl.drawBufferInfo(gl, unitQuadBufferInfo);

  return fbi.attachments[0];
}

// Stole from https://webglfundamentals.org/webgl/lessons/webgl-qna-determine-min-max-values-for-the-entire-image.html
function getTextureMinMax(inputTexture: WebGLTexture): [number, number] {
  let framebuffers = [];
  let w = canvas.width;
  let h = canvas.height;
  while (w > 1 || h > 1) {
    w = Math.max(1, (w + 1) / 2 | 0);
    h = Math.max(1, (h + 1) / 2 | 0);

    // creates a framebuffer and creates and attaches an RGBA/UNSIGNED texture
    var fb = twgl.createFramebufferInfo(gl, [
      {
        internalFormat: gl.RG32F,
        format: gl.RG,
        type: gl.FLOAT,
        min: gl.NEAREST,
        mag: gl.NEAREST,
        wrap: gl.CLAMP_TO_EDGE,
      },
    ], w, h);
    framebuffers.push(fb);
  }

  var uniforms = {
    u_srcResolution: [canvas.width, canvas.height],
    u_texture: inputTexture,
    u_dstResolution: null,
  };

  gl.useProgram(minmaxProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, minmaxProgramInfo, unitQuadBufferInfo);

  w = canvas.width;
  h = canvas.height;
  framebuffers.forEach(function(fbi, ndx) {
    w = Math.max(1, (w + 2 - 1) / 2 | 0);
    h = Math.max(1, (h + 2 - 1) / 2 | 0);
    uniforms.u_dstResolution = [w, h];
    twgl.bindFramebufferInfo(gl, fbi);
    twgl.setUniforms(minmaxProgramInfo, uniforms);
    twgl.drawBufferInfo(gl, unitQuadBufferInfo);

    uniforms.u_texture = fbi.attachments[0];
    uniforms.u_srcResolution = [w, h];
  });

  let minmax = new Float32Array(2);
  gl.readPixels(0, 0, 1, 1, gl.RG, gl.FLOAT, minmax);

  return [minmax[0], minmax[1]];
}

function render(time) {
  canvas.width = width;
  canvas.height = height;

  gl.viewport(0, 0, canvas.width, canvas.height);
  twgl.bindFramebufferInfo(gl, fb1);
  time /= 500;
  const mouseUniforms = {
    mouse_pos: [Math.sin(time / 2) * 100 + 256, Math.sin(time) * 100 + 192],
    // mouse_pos: mousePos,
  };

  gl.useProgram(mouseProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, mouseProgramInfo, unitQuadBufferInfo);
  twgl.setUniforms(mouseProgramInfo, mouseUniforms);
  twgl.drawBufferInfo(gl, unitQuadBufferInfo);

  const [minVal, maxVal] = getTextureMinMax(convertR32FtoRG32F(fb1.attachments[0]));

  twgl.bindFramebufferInfo(gl);
  const uniforms = {
    u_texture: fb1.attachments[0],
    u_lut: current_lut,
    min_value: minVal,
    max_value: maxVal,
  };

  gl.useProgram(colorProgramInfo.program);
  twgl.setBuffersAndAttributes(gl, colorProgramInfo, unitQuadBufferInfo);
  twgl.setUniforms(colorProgramInfo, uniforms);
  twgl.drawBufferInfo(gl, unitQuadBufferInfo);

  requestAnimationFrame(render);
}
requestAnimationFrame(render);
