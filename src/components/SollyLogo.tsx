export function SollyLogo({
  className = "h-8 w-auto",
  beta = true,
}: {
  className?: string;
  beta?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-lg btn-primary" />
        <svg viewBox="0 0 24 24" fill="none" className="absolute inset-0 h-8 w-8 p-1.5 text-white">
          <path d="M20 6.5c-1.6-.7-3.3-1.2-5-1.4-.2.4-.5.9-.7 1.3-1.8-.3-3.7-.3-5.5 0-.2-.5-.4-.9-.7-1.3-1.7.3-3.4.7-5 1.4C.8 11 .1 15.3.5 19.6c1.9 1.4 3.9 2.3 5.9 2.9.5-.6.9-1.3 1.2-2-.7-.3-1.4-.6-2-1 .2-.1.3-.3.5-.4 3.8 1.8 7.9 1.8 11.7 0 .2.1.3.3.5.4-.6.4-1.3.7-2 1 .4.7.8 1.4 1.2 2 2-.6 4-1.5 5.9-2.9.5-5-1-9.3-3.4-13.1zM8.5 16.4c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-1 2.4-2.1 2.4zm7 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.1 1.1 2.1 2.4-.9 2.4-2.1 2.4z" fill="currentColor"/>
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
