import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { AttendanceRow } from "@/lib/attendance";

const db = supabase as any;

export interface Attendee {
  id: string;
  meno: string;
  priezvisko: string;
  stupen: string;
  userId: string | null;
  isCompetitor: boolean;
  inAttendance: boolean;
}

/**
 * Zámerne číta `members` priamo: admin, kouč a tréner dostanú všetkých,
 * bežný účet iba svojich členov – presne toľko, koľko má pri dochádzke vidieť.
 */
async function fetchAttendees(): Promise<Attendee[]> {
  const { data, error } = await db
    .from("members")
    .select("id, meno, priezvisko, stupen, user_id, is_competitor, in_attendance")
    .order("priezvisko")
    .order("id");
  if (error) throw error;
  return (data ?? [])
    .map((r: any) => ({
      id: r.id,
      meno: r.meno,
      priezvisko: r.priezvisko,
      stupen: r.stupen ?? "",
      userId: r.user_id ?? null,
      isCompetitor: r.is_competitor,
      inAttendance: r.in_attendance,
    }))
    .sort((a: Attendee, b: Attendee) => a.priezvisko.localeCompare(b.priezvisko, "sk") || a.meno.localeCompare(b.meno, "sk"));
}

async function fetchAttendance(trainingIds: string[]): Promise<AttendanceRow[]> {
  if (trainingIds.length === 0) return [];
  const out: AttendanceRow[] = [];
  const page = 1000;
  for (let from = 0; ; ) {
    const { data, error } = await db
      .from("training_attendance")
      .select("training_id, member_id")
      .in("training_id", trainingIds)
      .order("id")
      .range(from, from + page - 1);
    if (error) throw error;
    const rows = data ?? [];
    for (const r of rows) out.push({ trainingId: r.training_id, memberId: r.member_id });
    if (rows.length === 0) break;
    from += rows.length;
    if (rows.length < page) break;
  }
  return out;
}

export function useAttendance(monthKey: string, trainingIds: string[]) {
  const qc = useQueryClient();
  const attKey = ["training_attendance", monthKey, trainingIds.length];

  const attendeesQuery = useQuery({ queryKey: ["attendees"], queryFn: fetchAttendees });
  const attendanceQuery = useQuery({
    queryKey: attKey,
    queryFn: () => fetchAttendance(trainingIds),
    enabled: trainingIds.length > 0,
  });

  const toggle = useMutation({
    mutationFn: async (v: { trainingId: string; memberId: string; present: boolean; userId: string }) => {
      if (v.present) {
        const { error } = await db
          .from("training_attendance")
          .upsert(
            { training_id: v.trainingId, member_id: v.memberId, marked_by: v.userId },
            { onConflict: "training_id,member_id", ignoreDuplicates: true }
          );
        if (error) throw error;
      } else {
        const { error } = await db
          .from("training_attendance")
          .delete()
          .eq("training_id", v.trainingId)
          .eq("member_id", v.memberId);
        if (error) throw error;
      }
    },
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: attKey });
      const prev = qc.getQueryData<AttendanceRow[]>(attKey) ?? [];
      const rest = prev.filter((r) => !(r.trainingId === v.trainingId && r.memberId === v.memberId));
      qc.setQueryData(attKey, v.present ? [...rest, { trainingId: v.trainingId, memberId: v.memberId }] : rest);
      return { prev };
    },
    onError: (e: any, _v, ctx) => {
      if (ctx) qc.setQueryData(attKey, ctx.prev);
      toast.error("Dochádzku sa nepodarilo uložiť: " + e.message);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["training_attendance"] }),
  });

  const selfCheckIn = useMutation({
    mutationFn: async (v: { trainingId: string; memberId: string; userId: string }) => {
      const { error } = await db
        .from("training_attendance")
        .upsert(
          { training_id: v.trainingId, member_id: v.memberId, marked_by: v.userId },
          { onConflict: "training_id,member_id", ignoreDuplicates: true }
        );
      if (error) throw error;
    },
    onSuccess: () => toast.success("Účasť zapísaná"),
    onError: () => toast.error("Účasť sa dá odkliknúť iba počas tréningu. Požiadaj trénera, aby ťa zapísal."),
    onSettled: () => qc.invalidateQueries({ queryKey: ["training_attendance"] }),
  });

  const setInAttendance = useMutation({
    mutationFn: async (v: { memberId: string; inAttendance: boolean }) => {
      const { data, error } = await db
        .from("members")
        .update({ in_attendance: v.inAttendance })
        .eq("id", v.memberId)
        .select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("Na túto zmenu nemáš oprávnenie.");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendees"] }),
    onError: (e: any) => toast.error("Chyba: " + e.message),
  });

  const addAttendee = useMutation({
    mutationFn: async (v: { meno: string; priezvisko: string; datumNarodenia: string | null }) => {
      const { error } = await db.from("members").insert({
        meno: v.meno,
        priezvisko: v.priezvisko,
        datum_narodenia: v.datumNarodenia,
        is_competitor: false,
        is_trainee: false,
        in_attendance: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendees"] });
      toast.success("Cvičenec pridaný");
    },
    onError: (e: any) => toast.error("Chyba pri pridávaní: " + e.message),
  });

  return {
    attendees: attendeesQuery.data ?? [],
    attendance: attendanceQuery.data ?? [],
    isLoading: attendeesQuery.isLoading || attendanceQuery.isLoading,
    error: attendeesQuery.error || attendanceQuery.error,
    toggle,
    selfCheckIn,
    setInAttendance,
    addAttendee,
  };
}
