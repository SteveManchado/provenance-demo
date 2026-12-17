/**
 * Generated abstract "artwork" so the demo needs no image assets or licences.
 * Deterministic from the id, so server and client render the same SVG.
 */
function seeded(id: string) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
}

export function ArtworkThumb({ id, hue, title, className = "" }: { id: string; hue: number; title: string; className?: string }) {
  const r = seeded(id);
  const shapes = Array.from({ length: 5 }, (_, i) => ({
    x: r() * 100,
    y: r() * 100,
    size: 18 + r() * 46,
    rotate: r() * 90,
    color: `hsl(${(hue + i * 37 + r() * 40) % 360} ${35 + r() * 35}% ${30 + r() * 40}%)`,
    circle: r() > 0.55,
  }));

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Generated preview for ${title}`} className={className}>
      <rect width="100" height="100" fill={`hsl(${hue} 25% 90%)`} />
      {shapes.map((s, i) =>
        s.circle ? (
          <circle key={i} cx={s.x} cy={s.y} r={s.size / 2} fill={s.color} opacity={0.85} />
        ) : (
          <rect
            key={i}
            x={s.x - s.size / 2}
            y={s.y - s.size / 2}
            width={s.size}
            height={s.size * 0.7}
            fill={s.color}
            opacity={0.85}
            transform={`rotate(${s.rotate} ${s.x} ${s.y})`}
          />
        ),
      )}
    </svg>
  );
}
