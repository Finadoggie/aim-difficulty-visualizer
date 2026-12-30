import * as twgl from 'twgl.js';

import vs from '../../Shaders/default.vert?raw';
import anglefs from '../../Shaders/Preprocessing/angle.frag?raw';

import { BasicRenderStep } from '../BasicRenderStep';
import type { HitCircle } from '../../Utils/HitCircle';

export class AngleStep extends BasicRenderStep {
  protected CreateProgramInfo(): void {
    this.programInfo = twgl.createProgramInfo(this.gl, [vs, anglefs]);
  }

  public Compute(last0: HitCircle, last1: HitCircle): twgl.FramebufferInfo {
    let uniforms = {
      uLast0Pos: last0.GetPosition(),
      uLast1Pos: last1.GetPosition(),
    };

    return this._compute(uniforms);
  }
}
