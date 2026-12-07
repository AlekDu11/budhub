import { useId } from "react";
import type { ProfileKind } from "@/lib/data";

/** Engineering-drawing style cross-sections: hatched section + dimension lines. */
export function Profile({
  kind,
  className = "",
  animate = false,
  dims = true,
}: {
  kind: ProfileKind;
  className?: string;
  animate?: boolean;
  dims?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const H = `url(#h${id})`;
  const stroke = "currentColor";
  const dim = "var(--color-temper)";

  const Dim = ({ x1, y1, x2, y2, label, lx, ly }: { x1: number; y1: number; x2: number; y2: number; label: string; lx: number; ly: number }) => (
    <g className="dim" stroke={dim} strokeWidth={0.8} fill={dim}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} markerStart={`url(#a${id})`} markerEnd={`url(#a${id})`} />
      <text x={lx} y={ly} stroke="none" fontSize={9} fontFamily="var(--font-sans)" textAnchor="middle">{label}</text>
    </g>
  );

  const shapes: Record<ProfileKind, React.ReactNode> = {
    ibeam: (
      <>
        <path d="M60 30h80v10h-34v80h34v10H60v-10h34V40H60z" fill={H} />
        {dims && <><Dim x1={46} y1={30} x2={46} y2={130} label="h" lx={38} ly={83} /><Dim x1={60} y1={144} x2={140} y2={144} label="b" lx={100} ly={156} /></>}
      </>
    ),
    channel: (
      <>
        <path d="M70 30h64v10H82v80h52v10H70z" fill={H} />
        {dims && <><Dim x1={56} y1={30} x2={56} y2={130} label="h" lx={48} ly={83} /><Dim x1={70} y1={144} x2={134} y2={144} label="b" lx={102} ly={156} /></>}
      </>
    ),
    angle: (
      <>
        <path d="M66 28h12v92h66v12H66z" fill={H} />
        {dims && <><Dim x1={52} y1={28} x2={52} y2={132} label="b" lx={44} ly={83} /><Dim x1={66} y1={146} x2={144} y2={146} label="b" lx={105} ly={158} /></>}
      </>
    ),
    pipe: (
      <>
        <circle cx={100} cy={78} r={48} fill={H} />
        <circle cx={100} cy={78} r={38} fill="var(--color-card)" />
        <line x1={40} y1={78} x2={160} y2={78} stroke={stroke} strokeWidth={0.5} strokeDasharray="8 3 2 3" />
        <line x1={100} y1={20} x2={100} y2={136} stroke={stroke} strokeWidth={0.5} strokeDasharray="8 3 2 3" />
        {dims && <Dim x1={52} y1={146} x2={148} y2={146} label="D × s" lx={100} ly={158} />}
      </>
    ),
    round: (
      <>
        <circle cx={100} cy={78} r={44} fill={H} />
        <line x1={44} y1={78} x2={156} y2={78} stroke={stroke} strokeWidth={0.5} strokeDasharray="8 3 2 3" />
        <line x1={100} y1={24} x2={100} y2={132} stroke={stroke} strokeWidth={0.5} strokeDasharray="8 3 2 3" />
        {dims && <Dim x1={56} y1={142} x2={144} y2={142} label="Ø" lx={100} ly={155} />}
      </>
    ),
    rebar: (
      <>
        <path d="M20 66h160v24H20z" fill={H} />
        {[30, 50, 70, 90, 110, 130, 150, 170].map((x) => (
          <path key={x} d={`M${x} 60l8 36`} stroke={stroke} strokeWidth={2.2} fill="none" />
        ))}
        <path d="M20 78h160" stroke={stroke} strokeWidth={0.5} strokeDasharray="8 3 2 3" />
        {dims && <Dim x1={190} y1={66} x2={190} y2={90} label="Ø" lx={190} ly={56} />}
      </>
    ),
    sheet: (
      <>
        <path d="M24 92l110-38 44 18-110 38z" fill="var(--color-card)" />
        <path d="M24 92l44 18v8l-44-18z M68 110l110-38v8L68 118z" fill={H} />
        <path d="M24 92l110-38 44 18-110 38z" fill="none" />
        {dims && <Dim x1={186} y1={72} x2={186} y2={80} label="s" lx={194} ly={79} />}
      </>
    ),
    checker: (
      <>
        <path d="M24 92l110-38 44 18-110 38z" fill="var(--color-card)" />
        <path d="M24 92l44 18v6l-44-18z M68 110l110-38v6L68 116z" fill={H} />
        {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => (
          <path key={`${r}${c}`} d={`M${44 + c * 15 + r * 8} ${86 - c * 5 + r * 4}l7 -4`} stroke={stroke} strokeWidth={1.6} />
        )))}
      </>
    ),
    expanded: (
      <>
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
          <path key={`${r}${c}`} d={`M${36 + c * 28 + (r % 2) * 14} ${40 + r * 22}l14 -10 14 10 -14 10z`} fill="none" strokeWidth={2.4} />
        )))}
      </>
    ),
    corrugated: (
      <>
        <path d="M16 96l14-30h18l14 30h18l14-30h18l14 30h18l14-30h18l14 30" fill="none" strokeWidth={2.4} />
        <path d="M16 104l14-30h18l14 30h18l14-30h18l14 30h18l14-30h18l14 30" fill="none" strokeWidth={0.6} strokeDasharray="3 3" />
        {dims && <Dim x1={30} y1={56} x2={62} y2={56} label="крок" lx={46} ly={48} />}
      </>
    ),
    tile: (
      <>
        <path d="M16 70c14-22 28-22 42 0s28 22 42 0 28-22 42 0 28 22 42 0" fill="none" strokeWidth={2.4} />
        <path d="M16 104c14-22 28-22 42 0s28 22 42 0 28-22 42 0 28 22 42 0" fill="none" strokeWidth={2.4} />
        <path d="M16 70v34M184 70v34" strokeWidth={0.6} strokeDasharray="3 3" />
      </>
    ),
    sandwich: (
      <>
        <rect x={20} y={52} width={160} height={6} fill={H} />
        <rect x={20} y={58} width={160} height={40} fill="var(--color-straw-soft)" />
        {[30, 50, 70, 90, 110, 130, 150, 170].map((x) => <path key={x} d={`M${x} 62q4 8 0 16t0 16`} fill="none" strokeWidth={0.8} />)}
        <rect x={20} y={98} width={160} height={6} fill={H} />
        {dims && <Dim x1={190} y1={52} x2={190} y2={104} label="t" lx={198} ly={81} />}
      </>
    ),
    screw: (
      <>
        <path d="M60 64h24v24H60z" fill={H} />
        <path d="M52 88h40v6H52z" fill="var(--color-card)" />
        <path d="M84 72h76l12 4-12 4H84z" fill="none" />
        {[92, 104, 116, 128, 140, 152].map((x) => <path key={x} d={`M${x} 66l6 20`} strokeWidth={1.4} />)}
        {dims && <Dim x1={84} y1={104} x2={172} y2={104} label="L" lx={128} ly={118} />}
      </>
    ),
    wool: (
      <>
        <rect x={26} y={44} width={148} height={64} fill="var(--color-straw-soft)" />
        {[0, 1, 2, 3, 4, 5].map((r) => <path key={r} d={`M30 ${52 + r * 10}q12 -6 24 0t24 0 24 0 24 0 24 0 18 0`} fill="none" strokeWidth={0.9} />)}
        {dims && <Dim x1={184} y1={44} x2={184} y2={108} label="t" lx={192} ly={80} />}
      </>
    ),
    eps: (
      <>
        <rect x={26} y={44} width={148} height={64} fill="var(--color-card)" />
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={34 + (i % 10) * 15 + ((i / 10) | 0) % 2 * 6} cy={54 + ((i / 10) | 0) * 15} r={4.5} fill="none" strokeWidth={0.8} />)}
        {dims && <Dim x1={184} y1={44} x2={184} y2={108} label="t" lx={192} ly={80} />}
      </>
    ),
    facade: (
      <>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={36 + c * 44 + (r % 2) * 10} y={30 + r * 34} width={40} height={30} fill={(r + c) % 2 ? H : "var(--color-card)"} />))}
      </>
    ),
    mesh: (
      <>
        {Array.from({ length: 9 }).map((_, i) => <path key={"v" + i} d={`M${36 + i * 16} 30v100`} strokeWidth={1} />)}
        {Array.from({ length: 7 }).map((_, i) => <path key={"h" + i} d={`M36 ${34 + i * 16}h128`} strokeWidth={1} />)}
      </>
    ),
    box: <rect x={50} y={40} width={100} height={80} rx={6} fill={H} />,
    glue: (
      <>
        <path d="M62 36h76l8 96H54z" fill="var(--color-card)" />
        <path d="M62 36h76l2 22H60z" fill={H} />
        <path d="M74 86h52M74 98h36" strokeWidth={1.4} />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 200 160" className={`${animate ? "draw-in" : ""} ${className}`} fill="none" stroke={stroke} strokeWidth={1.4} strokeLinejoin="round" aria-hidden="true">
      <defs>
        <pattern id={`h${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--color-card)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeWidth="1" />
        </pattern>
        <marker id={`a${id}`} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L7 4L0 7" fill="none" stroke={dim} strokeWidth="1.2" />
        </marker>
      </defs>
      {shapes[kind]}
    </svg>
  );
}
