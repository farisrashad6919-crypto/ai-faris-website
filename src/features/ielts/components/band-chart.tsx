type Props = {
  values: number[];
  target?: number | null;
  label: string;
};

/*
 * Band history as a small line with a tick per mark. No chart library, no client
 * JavaScript: the numbers come from released marks only.
 *
 * The vertical range follows the marks (plus the target) instead of the whole
 * 0 to 9 scale, so a half band of progress is visible. The exact numbers sit
 * beside the chart.
 */
export function BandChart({ values, target, label }: Props) {
  const width = 200;
  const height = 56;
  const padX = 4;
  const padY = 8;
  const known = typeof target === "number" ? [...values, target] : values;
  let bottom = Math.max(0, Math.floor((Math.min(...known) - 0.5) * 2) / 2);
  let top = Math.min(9, Math.ceil((Math.max(...known) + 0.5) * 2) / 2);
  if (top - bottom < 1.5) {
    const middle = (top + bottom) / 2;
    bottom = Math.max(0, middle - 0.75);
    top = Math.min(9, middle + 0.75);
  }
  const y = (band: number) => padY + ((top - Math.min(top, Math.max(bottom, band))) / (top - bottom)) * (height - padY * 2);
  const x = (index: number) => (values.length === 1 ? width / 2 : padX + (index / (values.length - 1)) * (width - padX * 2));
  const points = values.map((band, index) => `${x(index)},${y(band)}`).join(" ");
  const last = values[values.length - 1];

  return (
    <svg
      aria-label={`${label}: ${values.map((band) => band.toFixed(1)).join(", then ")}`}
      className="h-14 w-full"
      preserveAspectRatio="none"
      role="img"
      viewBox={`0 0 ${width} ${height}`}
    >
      {typeof target === "number" && target >= bottom && target <= top ? (
        <line stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.35" strokeWidth="1" x1={0} x2={width} y1={y(target)} y2={y(target)} />
      ) : null}
      {values.length > 1 ? (
        <polyline fill="none" points={points} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      ) : null}
      {values.map((band, index) => (
        <line
          key={index}
          stroke="currentColor"
          strokeWidth={index === values.length - 1 ? 2.5 : 1.5}
          vectorEffect="non-scaling-stroke"
          x1={x(index)}
          x2={x(index)}
          y1={y(band) - 2.5}
          y2={y(band) + 2.5}
        />
      ))}
      <title>{`${label}: ${last.toFixed(1)}`}</title>
    </svg>
  );
}
