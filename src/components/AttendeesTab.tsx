import { useMemo, useState } from "react";
import { Search, UserPlus, UserMinus, Undo2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { Attendee } from "@/hooks/useAttendance";

interface Props {
  attendees: Attendee[];
  perMember: Map<string, number>;
  recorded: number;
  monthTitle: string;
  isStaff: boolean;
  isAdmin: boolean;
  onSetInAttendance: (memberId: string, inAttendance: boolean) => void;
  onAdd: (v: { meno: string; priezvisko: string; datumNarodenia: string | null }) => Promise<unknown>;
}

const AttendeesTab = ({ attendees, perMember, recorded, monthTitle, isStaff, isAdmin, onSetInAttendance, onAdd }: Props) => {
  const [search, setSearch] = useState("");
  const [showOthers, setShowOthers] = useState(false);
  const [adding, setAdding] = useState(false);
  const [meno, setMeno] = useState("");
  const [priezvisko, setPriezvisko] = useState("");
  const [narodenie, setNarodenie] = useState("");

  const q = search.trim().toLowerCase();
  const match = (a: Attendee) => !q || `${a.priezvisko} ${a.meno}`.toLowerCase().includes(q);
  const active = useMemo(() => attendees.filter((a) => a.inAttendance && match(a)), [attendees, q]);
  const others = useMemo(() => attendees.filter((a) => !a.inAttendance && match(a)), [attendees, q]);

  const submit = async () => {
    if (!meno.trim() || !priezvisko.trim()) return;
    await onAdd({ meno: meno.trim(), priezvisko: priezvisko.trim(), datumNarodenia: narodenie || null });
    setMeno("");
    setPriezvisko("");
    setNarodenie("");
    setAdding(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hľadať cvičenca"
            aria-label="Hľadať v zozname cvičencov"
            className="pl-8"
          />
        </div>
        {isAdmin && (
          <Button size="sm" className="shrink-0" onClick={() => setAdding(true)}>
            <UserPlus className="h-4 w-4 sm:mr-1.5" />
            <span className="hidden sm:inline">Pridať cvičenca</span>
          </Button>
        )}
      </div>

      <div className="text-[11px] text-muted-foreground">
        {isStaff ? `${active.length} cvičencov` : "Tvoji cvičenci"} · {monthTitle} · dochádzka zapísaná na {recorded}{" "}
        {recorded === 1 ? "tréningu" : "tréningoch"}
      </div>

      {active.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          {isStaff ? "V zozname zatiaľ nikto nie je." : "K tvojmu účtu zatiaľ nie je priradený žiadny cvičenec."}
        </div>
      )}

      <div className="space-y-1.5">
        {active.map((a) => (
          <div key={a.id} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="text-sm truncate">
                {a.priezvisko} {a.meno}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {[a.stupen, a.isCompetitor ? "pretekár" : "nesúťaží"].filter(Boolean).join(" · ")}
              </div>
            </div>
            <Badge variant="outline" className="shrink-0 font-display text-sm" title="Počet tréningov v mesiaci">
              {perMember.get(a.id) ?? 0}×
            </Badge>
            {isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                title="Vyradiť zo zoznamu dochádzky"
                aria-label={`Vyradiť ${a.priezvisko} ${a.meno} zo zoznamu`}
                onClick={() => onSetInAttendance(a.id, false)}
              >
                <UserMinus className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {isAdmin && (
        <div className="pt-2 space-y-1.5">
          <Button variant="outline" size="sm" onClick={() => setShowOthers((v) => !v)}>
            {showOthers ? "Skryť nezaradených" : `Nezaradení členovia (${others.length})`}
          </Button>
          {showOthers &&
            others.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                <div className="min-w-0 flex-1 text-sm truncate text-muted-foreground">
                  {a.priezvisko} {a.meno}
                </div>
                <Button variant="ghost" size="sm" className="shrink-0" onClick={() => onSetInAttendance(a.id, true)}>
                  <Undo2 className="h-4 w-4 mr-1.5" /> Zaradiť
                </Button>
              </div>
            ))}
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display tracking-wider uppercase text-base">Nový cvičenec</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="att-meno">Meno</Label>
              <Input id="att-meno" value={meno} onChange={(e) => setMeno(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="att-priezvisko">Priezvisko</Label>
              <Input id="att-priezvisko" value={priezvisko} onChange={(e) => setPriezvisko(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="att-nar">Dátum narodenia (nepovinné)</Label>
              <Input id="att-nar" type="date" value={narodenie} onChange={(e) => setNarodenie(e.target.value)} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Pridá sa iba do dochádzky – nie medzi pretekárov ani do Posilňovania.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={submit} disabled={!meno.trim() || !priezvisko.trim()}>
              Pridať
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AttendeesTab;
