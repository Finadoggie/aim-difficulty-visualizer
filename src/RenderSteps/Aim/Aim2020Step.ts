import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import aimfs from '../../Shaders/Aim/aim2020.frag?raw';

import { BasicRenderStep } from '../BasicRenderStep';

export class Aim2020Step extends BasicRenderStep {
  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, aimfs]);
  }

  public Compute(jumpDistance: twgl.FramebufferInfo, angle: twgl.FramebufferInfo, deltaTime: number, prevJumpDistance: number, prevDeltaTime: number): twgl.FramebufferInfo {
    let uniforms = {
      uCurrJumpDistance: jumpDistance.attachments[0],
      uCurrAngle: angle.attachments[0],
      uCurrDeltaTime: deltaTime,
      uPrevJumpDistance: prevJumpDistance,
      uPrevDeltaTime: prevDeltaTime,
    };

    return this._compute(uniforms);
  }
}
