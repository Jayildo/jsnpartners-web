export function SectionHeading({ kicker, title, intro, className = "" }: { kicker: string; title: string; intro?: string; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="kicker">{kicker}</p>
      <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] whitespace-pre-line text-white md:text-6xl">{title}</h2>
      {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">{intro}</p>}
    </div>
  );
}
