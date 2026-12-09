import type { InquiryStatus } from "./types";

export const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: "신규",
  in_progress: "상담 중",
  won: "수주",
  lost: "종료",
  spam: "스팸",
};

export const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: "bg-gold/20 text-gold-dark",
  in_progress: "bg-sky-100 text-sky-800",
  won: "bg-emerald-100 text-emerald-800",
  lost: "bg-ink/8 text-ink/60",
  spam: "bg-red-50 text-red-700",
};

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
