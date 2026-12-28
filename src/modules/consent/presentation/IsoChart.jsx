// Decorative isometric bar chart for the consent notice. Each bar is three faces of a box on a 30° grid.
const X = 0.866;
const Y = 0.5;
const SIZE = 13;
const BARS = [
  { tone: 'lime', at: 0, height: 14 },
  { tone: 'pink', at: 17, height: 26 },
  { tone: 'sky', at: 34, height: 38 },
];

const ORIGIN = { x: 13, y: 40 };
const point = (a, b, up) => `${(ORIGIN.x + (a - b) * X).toFixed(1)},${(ORIGIN.y + (a + b) * Y - up).toFixed(1)}`;

function Box({ a, b, width, depth, height, base = 0, tone }) {
  const top = base + height;
  return (
    <g className={`iso-box iso-box--${tone}`}>
      <polygon className="iso-box__top" points={[point(a, b, top), point(a + width, b, top), point(a + width, b + depth, top), point(a, b + depth, top)].join(' ')} />
      <polygon className="iso-box__left" points={[point(a, b + depth, top), point(a + width, b + depth, top), point(a + width, b + depth, base), point(a, b + depth, base)].join(' ')} />
      <polygon className="iso-box__right" points={[point(a + width, b, top), point(a + width, b + depth, top), point(a + width, b + depth, base), point(a + width, b, base)].join(' ')} />
    </g>
  );
}

export default function IsoChart() {
  return (
    <svg className="iso-chart" viewBox="0 0 60 78" aria-hidden="true" focusable="false">
      {BARS.map(({ tone, at, height }) => (
        <Box key={tone} a={at} b={0} width={SIZE} depth={SIZE} height={height} tone={tone} />
      ))}
    </svg>
  );
}
