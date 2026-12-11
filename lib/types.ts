export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ko";

export const WORK_CATEGORIES = ["conference", "ceremony", "workshop", "fair", "festival", "party"] as const;
export type WorkCategory = (typeof WORK_CATEGORIES)[number];

export type Work = {
  id: string;
  slug: string;
  category: WorkCategory;
  title_ko: string;
  title_en: string;
  summary_ko: string;
  summary_en: string;
  story_ko: string;
  story_en: string;
  host_ko: string;
  host_en: string;
  date_label_ko: string;
  date_label_en: string;
  event_date: string | null;
  venue_ko: string;
  venue_en: string;
  participants_ko: string;
  participants_en: string;
  scope_ko: string;
  scope_en: string;
  cover_url: string | null;
  gallery: string[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export const CLIENT_KINDS = ["client", "partner"] as const;
export type ClientKind = (typeof CLIENT_KINDS)[number];

/** A host we delivered events for ('client') or a company we deliver events with ('partner'). */
export type Client = {
  id: string;
  kind: ClientKind;
  name_ko: string;
  name_en: string;
  /** Partner's field, e.g. LED·영상. Empty for clients. Stage and sound are in-house. */
  role_ko: string;
  role_en: string;
  logo_url: string | null;
  website: string | null;
  published: boolean;
  sort_order: number;
};

export const INQUIRY_STATUSES = ["new", "in_progress", "won", "lost", "spam"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = {
  id: string;
  created_at: string;
  updated_at: string;
  status: InquiryStatus;
  locale: Locale;
  event_type: string;
  attendees: string;
  budget: string;
  event_date: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  admin_note: string;
};

export type Localized = { ko: string; en: string };

export type Stat = { value: string; label: Localized };

export type SiteSettings = {
  hero: {
    eyebrow: Localized;
    title: Localized;
    subtitle: Localized;
    image_url: string;
  };
  stats: Stat[];
  contact: {
    phone: string;
    email: string;
    address: Localized;
    kakao_url: string;
    map_url: string;
    hours: Localized;
  };
  company: {
    name: Localized;
    ceo: Localized;
    business_number: string;
    privacy_officer: Localized;
  };
  social: {
    instagram: string;
    youtube: string;
    linkedin: string;
    blog: string;
  };
  notify_email: string;
};
