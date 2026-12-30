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
      last0_pos: last0.GetPosition(),
      last1_pos: last1.GetPosition(),
    };

    return this._compute(uniforms);
  }
}
