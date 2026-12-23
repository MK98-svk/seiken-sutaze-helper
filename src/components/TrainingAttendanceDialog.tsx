import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { TYPE_LABEL, type ClubTraining } from "@/hooks/useClubTrainings";
import type { Attendee } from "@/hooks/useAttendance";

interface Props {
  training: ClubTraining | null;
  attendees: Attendee[];
  presentIds: Set<string>;
  onToggle: (memberId: string, present: boolean) => void;
  onClose: () => void;
}

const TrainingAttendanceDialog = ({ training, attendees, presentIds, onToggle, onClose }: Props) => {
  const [search, setSearch] = useState("");

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendees.filter(
      (a) => (a.inAttendance || presentIds.has(a.id)) && (!q || `${a.priezvisko} ${a.meno}`.toLowerCase().includes(q))
    );
  }, [attendees, presentIds, search]);

  return (
    <Dialog open={!!training} onOpenChange={(o) => !o && (setSearch(""), onClose())}>
      <DialogContent className="max-w-md p-4 max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display tracking-wider uppercase text-base">
            Dochádzka {training && new Date(training.datum + "T00:00:00").toLocaleDateString("sk-SK")}
          </DialogTitle>
          <DialogDescription>
            {training && TYPE_LABEL[training.typ]} · prítomných{" "}
            <span className="text-primary font-semibold" data-testid="present-count">{presentIds.size}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hľadať cvičenca"
            aria-label="Hľadať cvičenca"
            className="pl-8"
          />
        </div>

        <div className="overflow-y-auto -mx-1 px-1 space-y-1.5 min-h-0">
          {list.length === 0 && <div className="text-sm text-muted-foreground py-4 text-center">Nikto sa nenašiel.</div>}
          {list.map((a) => {
            const present = presentIds.has(a.id);
            return (
              <label
                key={a.id}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 cursor-pointer ${
                  present ? "border-primary/60 bg-primary/10" : "border-border bg-card"
                }`}
              >
                <Checkbox
                  checked={present}
                  onCheckedChange={(v) => onToggle(a.id, v === true)}
                  aria-label={`${a.priezvisko} ${a.meno}`}
                  className="h-5 w-5"
                />
                <span className="min-w-0 flex-1 text-sm truncate">
                  {a.priezvisko} {a.meno}
                </span>
                {a.stupen && <span className="text-[10px] text-muted-foreground shrink-0">{a.stupen}</span>}
              </label>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TrainingAttendanceDialog;
