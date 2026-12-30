import * as twgl from 'twgl.js';

export abstract class RenderStep {
  protected gl: WebGL2RenderingContext;
  protected bufferInfo: twgl.BufferInfo;
  protected programInfo: twgl.ProgramInfo;

  constructor(gl: WebGL2RenderingContext, bufferInfo: twgl.BufferInfo) {
    this.gl = gl;
    this.bufferInfo = bufferInfo;

    this.CreateProgramInfo();
  }

  protected abstract CreateProgramInfo(): void;
}
