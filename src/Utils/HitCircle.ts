export class HitCircle {
  position: number[];
  deltaTime: number;

  constructor(x: number, y: number, deltaTime: number) {
    this.position = [x, y];
    this.deltaTime = deltaTime;
  }

  public GetPosition() {
    return [this.position[0], this.position[1]];
  }

  public GetDeltaTime() {
    return this.deltaTime;
  }
}
