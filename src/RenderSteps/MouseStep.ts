import * as twgl from 'twgl.js';

import vs from '../Shaders/default.vert?raw';
import mousefs from '../Shaders/mouse.frag?raw';

import { RenderStep } from './RenderStep';

export class MouseStep extends RenderStep {
  private fbi: twgl.FramebufferInfo;

  constructor(gl: WebGL2RenderingContext, bufferInfo: twgl.BufferInfo) {
    super(gl, bufferInfo);

    this.createFramebuffer();
  }

  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, mousefs]);
  }

  private createFramebuffer(): void {
    const fb_attachments = [
      {
        internalFormat: this.gl.R32F,
        format: this.gl.RED,
        type: this.gl.FLOAT,
        min: this.gl.NEAREST,
        mag: this.gl.NEAREST,
        wrap: this.gl.CLAMP_TO_EDGE,
      },
    ];

    this.fbi = twgl.createFramebufferInfo(this.gl, fb_attachments);
  }

  public Compute(mousePos: number[]): twgl.FramebufferInfo {
    var uniforms = {
      mouse_pos: mousePos,
    };

    this.gl.useProgram(this.programInfo.program);
    twgl.setBuffersAndAttributes(this.gl, this.programInfo, this.bufferInfo);

    twgl.bindFramebufferInfo(this.gl, this.fbi);
    twgl.setUniforms(this.programInfo, uniforms);
    twgl.drawBufferInfo(this.gl, this.bufferInfo);

    return this.fbi;
  }
}
