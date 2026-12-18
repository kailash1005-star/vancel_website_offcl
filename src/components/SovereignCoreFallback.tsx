export function SovereignCoreFallback() {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none"
      aria-label="Architectural schematic of private AI infrastructure perimeter"
    >
      <svg
        viewBox="0 0 460 460"
        className="w-full max-w-[440px] h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Enterprise Perimeter Boundary */}
        <circle
          cx="230"
          cy="230"
          r="196"
          stroke="rgba(59,130,246,0.28)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle cx="230" cy="230" r="168" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <polygon
          points="230,44 391,137 391,323 230,416 69,323 69,137"
          stroke="rgba(37,99,235,0.45)"
          strokeWidth="1.25"
          fill="rgba(12,14,20,0.55)"
        />

        {/* Orchestration Rings */}
        <ellipse
          cx="230"
          cy="230"
          rx="132"
          ry="56"
          transform="rotate(-24 230 230)"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
        <ellipse
          cx="230"
          cy="230"
          rx="132"
          ry="56"
          transform="rotate(24 230 230)"
          stroke="rgba(59,130,246,0.35)"
          strokeWidth="1"
        />

        {/* Internal Contained Nodes */}
        {[
          [230, 86],
          [354, 158],
          [354, 302],
          [230, 374],
          [106, 302],
          [106, 158],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <line
              x1="230"
              y1="230"
              x2={cx}
              y2={cy}
              stroke="rgba(59,130,246,0.22)"
              strokeWidth="1"
            />
            <circle cx={cx} cy={cy} r="4" fill="#0C0E14" stroke="#3B82F6" strokeWidth="1.5" />
          </g>
        ))}

        {/* Central Intelligence Core */}
        <polygon
          points="230,174 278,202 278,258 230,286 182,258 182,202"
          fill="rgba(37,99,235,0.14)"
          stroke="#3B82F6"
          strokeWidth="1.5"
        />
        <circle cx="230" cy="230" r="14" fill="#2563EB" fillOpacity="0.9" />
        <circle cx="230" cy="230" r="5" fill="#F3F4F6" />
      </svg>
    </div>
  );
}

