export interface Member {
  id: string;
  meno: string;
  priezvisko: string;
  stupen: string;
  datumNarodenia: string;
  pohlavie: string | null;
  vyska: number | null;
  vaha: number | null;
  kata: boolean;
  kobudo: boolean;
  kumite: boolean;
  zlato: number;
  striebro: number;
  bronz: number;
  userId: string | null;
  email?: string | null;
  isCompetitor?: boolean;
  isTrainee?: boolean;
  /** Cudzí člen: e-mail, dátum narodenia, výška a váha sú skryté. */
  restricted?: boolean;
  /** Vek v celých rokoch pri skrytom dátume narodenia (pre vekové kategórie). */
  vek?: number | null;
}


export interface Competition {
  id: string;
  nazov: string;
  datum: string;
  uventex_event_id?: number | null;
  uventex_synced_at?: string | null;
}

export interface CompetitionEntry {
  memberId: string;
  competitionId: string;
  registered: boolean;
}
