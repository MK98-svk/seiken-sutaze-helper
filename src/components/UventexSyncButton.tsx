import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props { competitions: { id: string; nazov: string; uventex_event_id?: number | null }[] }

/** Admin-only: refresh categories, start order and participants from Uventex. */
export default function UventexSyncButton({ competitions }: Props) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const linked = competitions.filter((c) => c.uventex_event_id);
  if (!linked.length) return null;
  const run = async () => {
    setBusy(true);
    try {
      for (const c of linked) {
        const { data, error } = await supabase.functions.invoke("uventex-sync", { body: { competitionId: c.id } });
        if (error) {
          const d = error instanceof FunctionsHttpError ? await error.context.text() : error.message;
          throw new Error(d);
        }
        const extra = [
          data.newEntries?.length ? `Nové v Uventexe: ${data.newEntries.join(", ")}` : "",
          data.missing?.length ? `Nenájdené: ${data.missing.join(", ")}` : "",
          data.timesPublished ? "" : "Časy Uventex zatiaľ nezverejnil.",
        ].filter(Boolean).join(" • ");
        toast.success(`${c.nazov}: aktualizovaných ${data.updated} kategórií`, { description: extra || undefined, duration: 12000 });
      }
      qc.invalidateQueries();
    } catch (e) {
      toast.error("Aktualizácia z Uventexu zlyhala", { description: String((e as Error).message).slice(0, 200) });
    } finally { setBusy(false); }
  };
  return (
    <Button variant="ghost" size="icon" onClick={run} disabled={busy} aria-label="Aktualizovať z Uventexu" title="Aktualizovať z Uventexu">
      <RefreshCw className={`h-5 w-5 ${busy ? "animate-spin" : ""}`} />
    </Button>
  );
}
