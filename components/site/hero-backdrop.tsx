"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const INTERVAL_MS = 5600;

/** Full-bleed photo crossfade behind the hero. Decorative: the headline carries the meaning. */
export function HeroBackdrop({ images }: { images: { src: string }[] }) {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduced || images.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reduced, images.length]);

  if (!images.length) return null;

  return (
    <div className="absolute inset-0" aria-hidden>
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt=""
          fill
          priority={i === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {images.length > 1 && (
        <p className="absolute top-24 right-[clamp(1.25rem,4vw,3rem)] z-20 font-serif text-2xl text-gold italic md:top-28">
          {String(index + 1).padStart(2, "0")}
          <span className="text-white/45"> / {String(images.length).padStart(2, "0")}</span>
        </p>
      )}
      {!reduced && images.length > 1 && (
        <div className="absolute inset-x-0 bottom-[4.75rem] z-20 h-[3px] bg-white/15 lg:bottom-0">
          <div key={index} className="hero-progress h-full bg-gold" />
        </div>
      )}
    </div>
  );
}
