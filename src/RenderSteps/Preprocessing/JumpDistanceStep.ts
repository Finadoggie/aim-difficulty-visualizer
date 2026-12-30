import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import jumpdistancefs from '../../Shaders/Preprocessing/jumpdistance.frag?raw';

import { BasicRenderStep } from '../BasicRenderStep';
import { HitCircle } from '../../Utils/HitCircle';

export class JumpDistanceStep extends BasicRenderStep {
  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, jumpdistancefs]);
  }

  public Compute(last0: HitCircle, cs: number): twgl.FramebufferInfo {
    let uniforms = {
      uLast0Pos: last0.GetPosition(),
      uCircleSize: cs,
    };

    return this._compute(uniforms);
  }
}
