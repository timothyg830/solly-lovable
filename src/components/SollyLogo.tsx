export function SollyLogo({
  className = "h-8 w-auto",
  beta = true,
}: {
  className?: string;
  beta?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-8 w-8 shrink-0">
        <div className="absolute inset-0 rounded-[10px] btn-primary" />
        {/* Solly mark — an orbiting spark ring around a bolt */}
        <svg viewBox="0 0 32 32" fill="none" className="absolute inset-0 h-8 w-8 text-white">
          <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" />
          <path
            d="M17.6 8.5 12 17.2h3.6L14.4 23.5 20 14.8h-3.6l1.2-6.3Z"
            fill="currentColor"
          />
          <circle cx="24.2" cy="9.4" r="2.1" fill="currentColor" />
        </svg>
      </div>
      <span className="text-xl font-bold tracking-tight text-foreground">Solly</span>
      {beta && (
        <span className="rounded-full border border-primary/40 bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary">
          Late Beta
        </span>
      )}
    </div>
  );
}
