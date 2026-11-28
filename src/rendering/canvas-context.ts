/** The 2D context of a canvas; throws where Canvas 2D is not available. */
export function get2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D is not available')
  return context
}
