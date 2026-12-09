export function SectionHeading({ kicker, title, intro, dark, className = "" }: { kicker: string; title: string; intro?: string; dark?: boolean; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="kicker">{kicker}</p>
      <h2 className={`mt-3 text-3xl font-bold leading-tight tracking-tight md:text-5xl ${dark ? "text-white" : ""}`}>{title}</h2>
      {intro && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-white/65" : "text-ink/65"}`}>{intro}</p>}
    </div>
  );
}
