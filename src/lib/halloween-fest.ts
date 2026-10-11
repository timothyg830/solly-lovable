import { useEffect, useState } from "react";

export const HALLOWEEN_FEST_END = Date.parse("2026-10-31T00:00:00Z");
export const HALLOWEEN_DISMISS_KEY = "solly:halloween-fest:2026:dismissed";
export const SOLLY_SHARE_URL = "https://solly-grow-your-community.lovable.app";

export function useHalloweenFest() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const update = () => setActive(Date.now() < HALLOWEEN_FEST_END);
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return active;
}