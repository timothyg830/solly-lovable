import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getCreditAccount, type CreditAccount } from "@/lib/credits.functions";

export function useCredits(enabled = true) {
  const load = useServerFn(getCreditAccount);
  const [account, setAccount] = useState<CreditAccount | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const next = await load({});
      setAccount(next);
    } catch {
      setAccount(null);
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    if (!enabled) { setLoading(false); return; }
    void refresh();
  }, [enabled, refresh]);

  return { account, loading, refresh, setAccount };
}
