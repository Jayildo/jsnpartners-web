import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { instrument, pretendard } from "../fonts";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/data";
import { IS_LIVE, SITE_URL } from "@/lib/site-url";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { MobileBar } from "@/components/site/mobile-bar";

export function generateStaticParams() {
  return [{ lang: "ko" }, { lang: "en" }];
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: dict.meta.title, template: `%s | JS & PARTNERS` },
    description: dict.meta.description,
    alternates: { canonical: `/${lang}`, languages: { ko: "/ko", en: "/en", "x-default": "/ko" } },
    openGraph: {
      type: "website",
      siteName: "JS & PARTNERS",
      locale: lang === "ko" ? "ko_KR" : "en_US",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [{ url: "/seed/seoul-meta-week-2025.jpg", width: 2000, height: 1333 }],
    },
    icons: { icon: "/favicon.ico" },
    ...(IS_LIVE ? {} : { robots: { index: false, follow: false } }),
  };
}

export const viewport: Viewport = {
  themeColor: "#050506",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSiteSettings();

  return (
    <html lang={lang} className={`${pretendard.variable} ${instrument.variable} bg-void`}>
      <body className="site bg-void text-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-ink"
        >
          {lang === "ko" ? "본문 바로가기" : "Skip to content"}
        </a>
        <Header locale={lang} nav={dict.nav} />
        <main id="main">{children}</main>
        <Footer locale={lang} dict={dict} settings={settings} />
        <MobileBar locale={lang} phone={settings.contact.phone} labels={dict.mobileBar} />
      </body>
    </html>
  );
}
