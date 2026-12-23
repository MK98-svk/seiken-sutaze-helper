import { Member, Competition } from "@/types/member";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { sk } from "date-fns/locale";
import { Loader2 } from "lucide-react";

interface Props {
  member: Member | null;
  competitions?: Competition[];
  /** Ak je zadané, dialóg ukáže kategórie člena v tejto súťaži namiesto histórie. */
  competitionId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const placementLabel = (p: number | null, n: number | null) => {
  if (!p) return "bez umiestnenia";
  const medal = p === 1 ? "🥇" : p === 2 ? "🥈" : p === 3 ? "🥉" : "";
  return `${medal} ${p}. miesto${n ? ` z ${n}` : ""}`.trim();
};

export default function MemberResultsDialog({ member, competitions, competitionId, open, onOpenChange }: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["member_history", member?.id, competitionId ?? null],
    enabled: open && !!member,
    queryFn: async () => {
      const [indiv, teams, comps] = await Promise.all([
        (supabase as any)
          .from("competition_results")
          .select("*")
          .eq("member_id", member!.id),
        (supabase as any).from("team_competition_results").select("*"),
        (supabase as any).from("competitions").select("id, nazov, datum"),
      ]);
      if (indiv.error) throw indiv.error;
      if (teams.error) throw teams.error;
      if (comps.error) throw comps.error;
      let cats: any[] = [];
      if (competitionId) {
        const c = await (supabase as any)
          .from("member_competition_categories")
          .select("*")
          .eq("member_id", member!.id)
          .eq("competition_id", competitionId);
        if (c.error) throw c.error;
        cats = c.data ?? [];
      }
      return { indiv: indiv.data ?? [], teams: teams.data ?? [], comps: comps.data ?? [], cats };
    },
  });

  const compById = new Map<string, { nazov: string; datum: string }>(
    [...(competitions ?? []), ...((data?.comps ?? []) as any[])].map((c: any) => [c.id, c])
  );


  const surname = member ? norm(member.priezvisko.trim()) : "";
  const firstName = member ? norm(member.meno.trim()) : "";

  // vek clena v den sutaze
  const ageAt = (compDatum?: string) => {
    if (member?.restricted && member.vek != null && compDatum) {
      // skryty datum narodenia: vek v den sutaze len odhadom z aktualneho veku
      return member.vek - (new Date().getFullYear() - new Date(compDatum).getFullYear());
    }
    if (!member?.datumNarodenia || !compDatum) return null;
    const b = new Date(member.datumNarodenia);
    const d = new Date(compDatum);
    let a = d.getFullYear() - b.getFullYear();
    const m = d.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && d.getDate() < b.getDate())) a -= 1;
    return a;
  };

  // vekovy rozsah z nazvu kategorie: "13 years", "14-15 years", "21 years & Above", "9 years & Under"
  const ageRange = (category?: string | null): [number, number] | null => {
    if (!category) return null;
    const c = category.toLowerCase();
    if (c.includes("parent")) return null;
    let m = c.match(/(\d+)\s*-\s*(\d+)\s*years/);
    if (m) return [Number(m[1]), Number(m[2])];
    m = c.match(/(\d+)\s*years?\s*(&|and)\s*above/);
    if (m) return [Number(m[1]), 120];
    m = c.match(/(\d+)\s*years?\s*(&|and)\s*under/);
    if (m) return [0, Number(m[1])];
    m = c.match(/(\d+)\s*years/);
    if (m) return [Number(m[1]), Number(m[1])];
    return null;
  };

  const teamRows = (data?.teams ?? []).filter((t: any) => {
    const txt = norm(`${t.members_text ?? ""} ${t.team_name ?? ""}`);
    if (!surname) return false;
    const nameHit =
      txt.includes(surname) || (firstName && txt.includes(`${firstName} ${surname}`));
    if (!nameHit) return false;
    // ak sedi cele meno, ber to ako isty zasah
    if (firstName && txt.includes(`${firstName} ${surname}`)) return true;
    // inak over vek voci kategorii (rozlisi menovcov v rodine)
    const comp = compById.get(t.competition_id);
    const age = ageAt(comp?.datum);
    const range = ageRange(t.category);
    if (age == null || !range) return true;
    const tol = member?.restricted ? 1 : 0;
    return age >= range[0] - tol && age <= range[1] + tol;
  });

  type Row = {
    key: string;
    compId: string;
    discipline: string;
    category: string | null;
    placement: number | null;
    num: number | null;
    team?: string | null;
  };

  const rows: Row[] = [
    ...(data?.indiv ?? []).map((r: any) => ({
      key: `i-${r.id}`,
      compId: r.competition_id,
      discipline: r.discipline,
      category: r.category,
      placement: r.placement,
      num: r.num_competitors,
    })),
    ...teamRows.map((r: any) => ({
      key: `t-${r.id}`,
      compId: r.competition_id,
      discipline: r.discipline,
      category: r.category,
      placement: r.placement,
      num: r.num_competitors,
      team: r.team_name || r.members_text,
    })),
  ];

  const grouped = new Map<string, Row[]>();
  rows.forEach((r) => {
    const list = grouped.get(r.compId) ?? [];
    list.push(r);
    grouped.set(r.compId, list);
  });

  const orderedComps = [...grouped.entries()].sort((a, b) => {
    const da = compById.get(a[0])?.datum ?? "";
    const db = compById.get(b[0])?.datum ?? "";
    return db.localeCompare(da);
  });

  const medals = {
    zlato: rows.filter((r) => r.placement === 1).length,
    striebro: rows.filter((r) => r.placement === 2).length,
    bronz: rows.filter((r) => r.placement === 3).length,
  };

  if (competitionId) {
    const comp = compById.get(competitionId);
    const resultFor = (disc: string, cat: string | null) =>
      (data?.indiv ?? []).find(
        (r: any) => r.competition_id === competitionId && r.category === cat &&
          norm(r.discipline).split(" ")[0] === norm(disc).split(" ")[0]
      );
    const entries = [
      ...((data?.cats ?? []) as any[]).map((c) => {
        const r = resultFor(c.discipline, c.category);
        return { key: `c-${c.id}`, discipline: c.discipline, category: c.category, team: null as string | null,
          num: c.num_competitors ?? r?.num_competitors ?? null, placement: r?.placement ?? null, participants: c.participants as any[] | null };
      }),
      ...teamRows.filter((t: any) => t.competition_id === competitionId).map((t: any) => ({
        key: `t-${t.id}`, discipline: t.discipline, category: t.category, team: (t.members_text || t.team_name) as string | null,
        num: t.num_competitors ?? null, placement: t.placement ?? null, participants: t.participants as any[] | null,
      })),
    ];
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">{member?.meno} {member?.priezvisko}</DialogTitle>
            <DialogDescription>Kategórie — {comp?.nazov ?? "súťaž"}</DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : entries.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">V tejto súťaži zatiaľ nemá zapísané žiadne kategórie.</div>
          ) : (
            <div className="space-y-3">
              {entries.map((e) => (
                <details key={e.key} className="rounded-lg border border-border group">
                  <summary className="px-3 py-2 cursor-pointer list-none flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                    <span className="capitalize font-medium">{e.discipline.toLowerCase()}</span>
                    {e.team && <span className="text-[11px] px-1.5 py-0.5 rounded bg-primary/15 text-primary">družstvo: {e.team}</span>}
                    <span className="text-xs text-muted-foreground basis-full sm:basis-auto">{e.category ?? "—"}</span>
                    <span className="ml-auto whitespace-nowrap text-xs">
                      {e.placement ? placementLabel(e.placement, e.num) : e.num != null ? `${e.num} ${e.team ? "družstiev" : "pretekárov"}` : ""}
                    </span>
                  </summary>
                  {e.participants?.length ? (
                    <ul className="border-t border-border px-3 py-2 space-y-0.5">
                      {e.participants.map((p: any, i: number) => (
                        <li key={i} className={`text-xs ${p.club?.includes("Seiken") ? "text-primary font-semibold" : ""}`}>
                          {p.name}{p.age != null ? ` (${p.age})` : ""}
                          {p.club && <span className="text-muted-foreground font-normal"> — {p.club}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </details>
              ))}
              <p className="text-[11px] text-muted-foreground">Klikni na kategóriu pre zoznam súperov.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {member?.meno} {member?.priezvisko}
          </DialogTitle>
          <DialogDescription>Výsledky zo všetkých súťaží (jednotlivci aj družstvá)</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground text-sm">
            Zatiaľ žiadne zaznamenané výsledky.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-4 text-sm bg-secondary/50 rounded-lg px-3 py-2">
              <span>🥇 <strong>{medals.zlato}</strong></span>
              <span>🥈 <strong>{medals.striebro}</strong></span>
              <span>🥉 <strong>{medals.bronz}</strong></span>
              <span className="text-muted-foreground ml-auto">{orderedComps.length} {orderedComps.length === 1 ? "súťaž" : orderedComps.length < 5 ? "súťaže" : "súťaží"}</span>
            </div>

            {orderedComps.map(([compId, list]) => {
              const comp = compById.get(compId);
              return (
                <div key={compId} className="rounded-lg border border-border">
                  <div className="px-3 py-2 bg-secondary/40 border-b border-border">
                    <div className="font-medium text-sm">{comp?.nazov ?? "Neznáma súťaž"}</div>
                    {comp?.datum && (
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(comp.datum), "d.M.yyyy", { locale: sk })}
                      </div>
                    )}
                  </div>
                  <ul className="divide-y divide-border">
                    {list.map((r) => (
                      <li key={r.key} className="px-3 py-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                        <span className="capitalize font-medium">{r.discipline}</span>
                        {r.team && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                            družstvo: {r.team}
                          </span>
                        )}
                        {r.category && <span className="text-xs text-muted-foreground">({r.category})</span>}
                        <span className="ml-auto whitespace-nowrap">{placementLabel(r.placement, r.num)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
