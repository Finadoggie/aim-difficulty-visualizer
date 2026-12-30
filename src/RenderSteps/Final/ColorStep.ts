import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import colorfs from '../../Shaders/Final/color.frag?raw';

import { RenderStep } from '../RenderStep';

export class ColorStep extends RenderStep {
  constructor(gl: WebGL2RenderingContext, bufferInfo: twgl.BufferInfo) {
    super(gl, bufferInfo);
  }

  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, colorfs]);
  }

  public Compute(texture: twgl.FramebufferInfo, lut: WebGLTexture, minmax: twgl.FramebufferInfo) {
    const uniforms = {
      u_texture: texture.attachments[0],
      u_lut: lut,
      u_minmax: minmax.attachments[0],
    };

    this.gl.useProgram(this.programInfo.program);
    twgl.setBuffersAndAttributes(this.gl, this.programInfo, this.bufferInfo);
    twgl.bindFramebufferInfo(this.gl);
    twgl.setUniforms(this.programInfo, uniforms);
    twgl.drawBufferInfo(this.gl, this.bufferInfo);
  }
}
