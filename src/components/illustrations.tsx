// Stand-ins for the Stitch-generated images, whose URLs sit behind a Google sign-in and don't load for visitors.

const INK = "#0B2C26";
const INK_SOFT = "#23423C";
const TERRA = "#A23E18";
const LINE = "#C1C8C5";
const PAPER = "#F5F3F0";

function Grid({ w, h, step = 20 }: { w: number; h: number; step?: number }) {
  const lines = [];
  for (let x = step; x < w; x += step) lines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={h} />);
  for (let y = step; y < h; y += step) lines.push(<line key={`y${y}`} x1={0} y1={y} x2={w} y2={y} />);
  return (
    <g stroke="#E4E2DF" strokeWidth="0.75">
      {lines}
    </g>
  );
}

function Leaf({ x, y, r, s = 1, fill }: { x: number; y: number; r: number; s?: number; fill: string }) {
  return (
    <path
      d="M0 0 C 6 -10, 22 -12, 30 0 C 22 12, 6 10, 0 0 Z M0 0 L 26 0"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      fill={fill}
      stroke={fill === "none" ? INK : PAPER}
      strokeWidth="1.2"
    />
  );
}

function CodeBlock({ x, y, w, lines }: { x: number; y: number; w: number; lines: number[] }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={20 + lines.length * 12} rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
      <circle cx={x + 10} cy={y + 9} r="2" fill={TERRA} />
      <circle cx={x + 17} cy={y + 9} r="2" fill={LINE} />
      {lines.map((len, i) => (
        <rect key={i} x={x + 10 + (i % 2) * 8} y={y + 18 + i * 12} width={len} height="4" rx="2" fill={i === 1 ? TERRA : INK_SOFT} opacity={i === 1 ? 0.85 : 0.7} />
      ))}
    </g>
  );
}

export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Ilustração editorial botânica conectando folhas orgânicas a blocos arquitetônicos de código">
      <rect width="400" height="300" fill={PAPER} />
      <Grid w={400} h={300} />
      <path d="M60 290 C 70 220, 130 210, 150 170 S 170 90, 240 80 S 330 60, 350 20" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Leaf x={92} y={232} r={-150} s={1.1} fill={INK_SOFT} />
      <Leaf x={120} y={205} r={-20} fill={TERRA} />
      <Leaf x={156} y={150} r={-160} s={0.9} fill="none" />
      <Leaf x={196} y={96} r={-40} s={1.2} fill={INK_SOFT} />
      <Leaf x={282} y={70} r={-170} fill={TERRA} />
      <Leaf x={322} y={48} r={-30} s={0.8} fill="none" />
      <CodeBlock x={200} y={150} w={150} lines={[90, 60, 110, 40]} />
      <CodeBlock x={40} y={40} w={120} lines={[70, 50, 85]} />
      <path d="M160 70 H 190 V 110" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M275 150 V 120" fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="190" cy="110" r="3.5" fill={TERRA} />
      <circle cx="275" cy="118" r="3.5" fill={INK} />
    </svg>
  );
}

export function FlowIllustration({ className }: { className?: string }) {
  const node = (x: number, y: number, accent = false) => (
    <g>
      <rect x={x} y={y} width="70" height="40" rx="4" fill={accent ? "#FFDBCF" : "#FFFFFF"} stroke={accent ? TERRA : INK} strokeWidth="1.5" />
      <rect x={x + 10} y={y + 12} width="40" height="4" rx="2" fill={accent ? TERRA : INK_SOFT} />
      <rect x={x + 10} y={y + 22} width="26" height="4" rx="2" fill={LINE} />
    </g>
  );
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label="Ilustração de fluxo arquitetônico estruturado">
      <rect width="300" height="300" fill={PAPER} />
      <Grid w={300} h={300} />
      <g fill="none" stroke={INK} strokeWidth="1.5">
        <path d="M85 70 H 115" />
        <path d="M185 70 H 215 V 115" />
        <path d="M250 155 V 185 H 185" />
        <path d="M115 205 H 85 V 235" />
      </g>
      <g fill={INK}>
        <path d="M115 66 l6 4 -6 4z" />
        <path d="M211 115 l4 6 4 -6z" />
        <path d="M185 181 l-6 4 6 4z" />
        <path d="M81 235 l4 6 4 -6z" />
      </g>
      {node(15, 50)}
      {node(115, 50)}
      {node(215, 115, true)}
      {node(115, 185)}
      {node(15, 241)}
      <Leaf x={232} y={250} r={-60} s={1.2} fill={INK_SOFT} />
      <Leaf x={238} y={262} r={-10} fill={TERRA} />
    </svg>
  );
}
