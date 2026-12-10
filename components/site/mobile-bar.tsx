import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/types";

/** Sticky bottom actions on small screens: the two things a visitor actually wants to do. */
export function MobileBar({ locale, phone, labels }: { locale: Locale; phone: string; labels: Dictionary["mobileBar"] }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-white/10 bg-black/85 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`} className="btn btn-outline !min-h-12 text-sm">
        {labels.call}
      </a>
      <Link href={`/${locale}/contact`} className="btn btn-gold !min-h-12 text-sm">
        {labels.inquiry}
      </Link>
    </div>
  );
}
