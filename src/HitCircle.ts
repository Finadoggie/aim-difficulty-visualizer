export class HitCircle {
  readonly pos: [number, number];
  readonly startTime: number;

  constructor(x: number, y: number, startTime: number) {
    this.pos = [x, y];
    this.startTime = startTime;
  }
}
