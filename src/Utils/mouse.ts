export function GetMousePos(canvas: HTMLCanvasElement, event: MouseEvent) {
  const rect = canvas.getBoundingClientRect();

  // Calculate scale factors in case CSS size differs from internal resolution
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  return [
    (event.clientX - rect.left) * scaleX,
    (rect.bottom - event.clientY) * scaleY,
  ];
}
