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
      u_jumpdistance: jumpDistance.attachments[0],
      u_angle: angle.attachments[0],
      deltatime: deltaTime,
      previous_jumpdistance: prevJumpDistance,
      previous_deltatime: prevDeltaTime,
    };

    return this._compute(uniforms);
  }
}
