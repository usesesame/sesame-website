type Row = readonly [x: number, y: number, width: number, height: number]
type LiftView = { size: readonly [width: number, height: number]; rows: readonly Row[] }
export type Lifts = { wide: LiftView; narrow?: LiftView }

const percent = (value: number) => +(value * 100).toFixed(4) + '%'

export function placeLift([x, y, width, height]: Row, [fullWidth, fullHeight]: LiftView['size']) {
  return {
    left: percent(x / fullWidth),
    top: percent(y / fullHeight),
    width: percent(width / fullWidth),
    height: percent(height / fullHeight),
    scale: percent(fullWidth / width),
    shift: 'translate(-' + percent(x / fullWidth) + ', -' + percent(y / fullHeight) + ')',
  }
}
