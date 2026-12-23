export function MascotHalo({ learning = false }: { learning?: boolean }) {
  const id = learning ? "reading-halo" : "coin-halo";
  const accent = learning ? "var(--primary)" : "var(--secondary)";
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 480 480" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={learning ? "var(--secondary)" : "var(--primary-subtle)"} stopOpacity={learning ? .12 : 1} />
          <stop offset="1" stopColor={learning ? "var(--secondary)" : "var(--primary)"} stopOpacity=".32" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="248" r="177" fill={`url(#${id})`} />
      <g fill="none" strokeLinecap="round">
        <circle cx="240" cy="248" r="164" stroke={learning ? "var(--secondary-subtle)" : "var(--background)"} strokeWidth="3" />
        <path stroke={learning ? "var(--secondary)" : "var(--primary)"} opacity=".42" strokeWidth="3"
          d="M45 228A196 196 0 0 0 308 432M426 187A196 196 0 0 1 434 276M365 97A196 196 0 0 0 124 90" />
        <g stroke={accent} strokeWidth="7">
          <path d="M56 172l-25-10m42-10-17-24m42 10-5-21" />
          <path d="M424 315a196 196 0 0 1-58 83" />
        </g>
        <circle cx="410" cy="151" r="10" stroke={accent} strokeWidth="5" />
      </g>
    </svg>
  );
}
