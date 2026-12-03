interface Props {
  size?: number;
  className?: string;
}

/**
 * Biểu tượng Bát Quái Hậu Thiên + Thái Cực Âm Dương chuẩn Đạo Gia.
 */
export function BaguaIcon({ size = 32, className = '' }: Props) {
  // Later Heaven Bagua trigrams around the octagon starting from Top (Ly, -90deg), clockwise every 45deg:
  // Ly [1,0,1], Khon [0,0,0], Doai [0,1,1], Can [1,1,1], Kham [0,1,0], Can(8) [1,0,0], Chan [0,0,1], Ton [1,1,0]
  // Lines listed from inner to outer bar.
  const trigrams: Array<{ angle: number; bars: [number, number, number] }> = [
    { angle: 0, bars: [1, 0, 1] },    // Top: Ly
    { angle: 45, bars: [0, 0, 0] },   // Top-Right: Khon
    { angle: 90, bars: [1, 1, 0] },   // Right: Doai (inner solid, middle solid, outer broken)
    { angle: 135, bars: [1, 1, 1] },  // Bottom-Right: Can 6
    { angle: 180, bars: [0, 1, 0] },  // Bottom: Kham
    { angle: 225, bars: [0, 0, 1] },  // Bottom-Left: Can 8 (outer solid)
    { angle: 270, bars: [1, 0, 0] },  // Left: Chan (inner solid)
    { angle: 315, bars: [0, 1, 1] },  // Top-Left: Ton (inner broken)
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-label="Biểu tượng Bát Quái Âm Dương"
    >
      {/* Octagon frame */}
      <polygon
        points="32,3 52.5,11.5 61,32 52.5,52.5 32,61 11.5,52.5 3,32 11.5,11.5"
        fill="var(--bg-card)"
        stroke="var(--accent-secondary)"
        strokeWidth="2.2"
      />

      {/* 8 Trigrams */}
      {trigrams.map(({ angle, bars }) => (
        <g
          key={angle}
          transform={`rotate(${angle} 32 32)`}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          {bars.map((solid, idx) => {
            const y = 14 - idx * 3.1; // inner=14, mid=10.9, outer=7.8
            if (solid === 1) {
              return <line key={idx} x1="26.5" y1={y} x2="37.5" y2={y} />;
            }
            return (
              <g key={idx}>
                <line x1="26.5" y1={y} x2="30.6" y2={y} />
                <line x1="33.4" y1={y} x2="37.5" y2={y} />
              </g>
            );
          })}
        </g>
      ))}

      {/* Inner Taiji circle */}
      <circle
        cx="32"
        cy="32"
        r="12.5"
        fill="#fcfaf4"
        stroke="var(--accent-primary)"
        strokeWidth="1.4"
      />
      <path
        d="M32,19.5 A12.5,12.5 0 0,1 32,44.5 A6.25,6.25 0 0,1 32,32 A6.25,6.25 0 0,0 32,19.5 Z"
        fill="#1f1b18"
      />
      <circle cx="32" cy="25.75" r="2.1" fill="#1f1b18" />
      <circle cx="32" cy="38.25" r="2.1" fill="#fcfaf4" />
    </svg>
  );
}
