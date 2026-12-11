import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const flagEmoji = (code?: string | null) => {
  if (!code) return "";
  const cc = code.slice(0, 2).toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return "";
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0)));
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

interface Props {
  memberId: string;
  competitionId: string;
  results: { discipline: string; category: string | null; placement: number | null }[];
}

/** Kategórie pretekára zo štartovej listiny (Uventex), s počtom a zoznamom súperov. */
export default function CompetitionCategoriesInline({ memberId, competitionId, results }: Props) {
  const { data } = useQuery({
    queryKey: ["member_comp_categories", memberId, competitionId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("member_competition_categories")
        .select("id, discipline, category, num_competitors, participants, schedule_day, tatami, start_order, start_time, category_code")
        .eq("member_id", memberId)
        .eq("competition_id", competitionId);
      if (error) throw error;
      const dayRank = (d?: string | null) => (d === "Sobota" ? 0 : d === "Nedeľa" ? 1 : 2);
      return ((data ?? []) as any[]).sort((a, b) => dayRank(a.schedule_day) - dayRank(b.schedule_day) || (a.start_time ?? "").localeCompare(b.start_time ?? "") || (a.start_order ?? 99) - (b.start_order ?? 99));
    },
  });
  if (!data?.length) return null;
  return (
    <div className="space-y-1.5">
      {data.map((c) => {
        const r = results.find(
          (x) => x.category === c.category && norm(x.discipline).split(" ")[0] === norm(c.discipline).split(" ")[0]
        );
        const list = (c.participants ?? []) as any[];
        return (
          <details key={c.id} className="rounded bg-secondary/60">
            <summary className="list-none cursor-pointer px-2.5 py-1.5 text-sm">
              <div className="flex items-center gap-2">
                <span className="capitalize font-medium">{c.discipline.toLowerCase()}</span>
                <span className="ml-auto text-xs whitespace-nowrap">
                  {r?.placement ? <b>{r.placement}. miesto</b> : null}
                  {c.num_competitors != null && <span className="text-muted-foreground"> {r?.placement ? "z" : ""} {c.num_competitors} pretekárov</span>}
                </span>
              </div>
              <div className="text-xs text-muted-foreground break-words">{c.category_code ? `${c.category_code} · ` : ""}{c.category}</div>
              {c.schedule_day && (
                <div className="text-xs text-primary">
                  {c.schedule_day}{c.start_time ? ` · odhad ${c.start_time}` : ""}{c.tatami ? ` · tatami ${c.tatami}` : ""}{c.start_order ? ` · ${c.start_order}. v poradí` : ""}
                </div>
              )}
            </summary>
            {list.length > 0 && (
              <ol className="border-t border-border px-2.5 py-1.5 space-y-1">
                {list.map((p, i) => {
                  const ours = p.club?.includes("Seiken");
                  return (
                    <li key={i} className={`text-xs flex gap-1.5 ${ours ? "text-primary font-semibold" : ""}`}>
                      <span className="w-4 shrink-0">{flagEmoji(p.country)}</span>
                      <span className="min-w-0">
                        {p.name}{p.age != null ? ` (${p.age})` : ""}
                        {p.club && <span className="block text-muted-foreground font-normal truncate">{p.club}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </details>
        );
      })}
    </div>
  );
}
