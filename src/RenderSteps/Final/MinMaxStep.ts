import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import downsample_minmaxfs from '../../Shaders/Final/downsample_minmax.frag?raw';

import { RenderStep } from '../RenderStep';

export class MinMaxStep extends RenderStep {
  private framebuffers: twgl.FramebufferInfo[];

  private width: number;
  private height: number;

  constructor(gl: WebGL2RenderingContext, bufferInfo: twgl.BufferInfo, width: number, height: number) {
    super(gl, bufferInfo);

    this.width = width;
    this.height = height;
    this.framebuffers = [];

    this.createFramebuffers();
  }

  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, downsample_minmaxfs]);
  }

  private createFramebuffers(): void {
    let w = this.width;
    let h = this.height;
    while (w > 1 || h > 1) {
      w = Math.max(1, (w + 1) / 2 | 0);
      h = Math.max(1, (h + 1) / 2 | 0);

      var fb = twgl.createFramebufferInfo(this.gl, [
        {
          internalFormat: this.gl.RG32F,
          format: this.gl.RG,
          type: this.gl.FLOAT,
          min: this.gl.NEAREST,
          mag: this.gl.NEAREST,
          wrap: this.gl.CLAMP_TO_EDGE,
        },
      ], w, h);
      this.framebuffers.push(fb);
    }
  }

  public Compute(inputFB: twgl.FramebufferInfo): twgl.FramebufferInfo {
    var uniforms = {
      u_srcResolution: [this.width, this.height],
      u_texture: inputFB.attachments[0],
      u_dstResolution: null,
    };

    this.gl.useProgram(this.programInfo.program);
    twgl.setBuffersAndAttributes(this.gl, this.programInfo, this.bufferInfo);

    let w = this.width;
    let h = this.height;

    let gl = this.gl;
    let programInfo = this.programInfo;
    let bufferInfo = this.bufferInfo;

    this.framebuffers.forEach(function(fbi, ndx) {
      w = Math.max(1, (w + 2 - 1) / 2 | 0);
      h = Math.max(1, (h + 2 - 1) / 2 | 0);
      uniforms.u_dstResolution = [w, h];
      twgl.bindFramebufferInfo(gl, fbi);
      twgl.setUniforms(programInfo, uniforms);
      twgl.drawBufferInfo(gl, bufferInfo);

      uniforms.u_texture = fbi.attachments[0];
      uniforms.u_srcResolution = [w, h];
    });

    return this.framebuffers[this.framebuffers.length - 1];
  }
}
