import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import convertfs from '../../Shaders/Final/r32f_to_rg32f.frag?raw';

import { RenderStep } from '../RenderStep';

export class ConvertToRG32FStep extends RenderStep {
  private fbi: twgl.FramebufferInfo;

  constructor(gl: WebGL2RenderingContext, bufferInfo: twgl.BufferInfo) {
    super(gl, bufferInfo);

    this.createFramebuffer();
  }

  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, convertfs]);
  }

  private createFramebuffer(): void {
    const fb_attachments = [
      {
        internalFormat: this.gl.RG32F,
        format: this.gl.RG,
        type: this.gl.FLOAT,
        min: this.gl.NEAREST,
        mag: this.gl.NEAREST,
        wrap: this.gl.CLAMP_TO_EDGE,
      },
    ];

    this.fbi = twgl.createFramebufferInfo(this.gl, fb_attachments);
  }

  public Compute(inputFB: twgl.FramebufferInfo): twgl.FramebufferInfo {
    var uniforms = {
      u_texture: inputFB.attachments[0],
    };

    this.gl.useProgram(this.programInfo.program);
    twgl.setBuffersAndAttributes(this.gl, this.programInfo, this.bufferInfo);

    twgl.bindFramebufferInfo(this.gl, this.fbi);
    twgl.setUniforms(this.programInfo, uniforms);
    twgl.drawBufferInfo(this.gl, this.bufferInfo);

    return this.fbi;
  }
}
