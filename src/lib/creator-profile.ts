export const SOCIALS = [
  { key: "discord", label: "Discord", placeholder: "https://discord.gg/yourserver" },
  { key: "x", label: "X / Twitter", placeholder: "https://x.com/you" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@you" },
  { key: "twitch", label: "Twitch", placeholder: "https://twitch.tv/you" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/you" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@you" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/you" },
  { key: "website", label: "Website", placeholder: "https://yoursite.com" },
] as const;

export const ACCENTS = ["#5865F2", "#57F287", "#EB459E", "#FEE75C", "#ED4245", "#00B0F4", "#F47B67", "#9B59B6"];
export const BANNERS = ["aurora", "sunset", "ocean", "midnight"] as const;

export const bannerBg = (style: string, accent: string) => {
  switch (style) {
    case "sunset": return `linear-gradient(135deg, ${accent}, #f97316 60%, #be123c)`;
    case "ocean": return `linear-gradient(135deg, #0ea5e9, ${accent} 70%)`;
    case "midnight": return `linear-gradient(135deg, #0b1020, ${accent}55 80%)`;
    default: return `radial-gradient(circle at 20% 20%, ${accent}, transparent 60%), radial-gradient(circle at 80% 60%, #a855f7aa, transparent 55%), #111322`;
  }
};

export type CustomLink = { label: string; url: string };

export const safeUrl = (u: string) => {
  try { const x = new URL(u.trim()); return x.protocol === "https:" || x.protocol === "http:" ? x.toString() : null; } catch { return null; }
};
