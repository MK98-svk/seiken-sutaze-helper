export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      club_trainings: {
        Row: {
          cas_do: string
          cas_od: string
          created_at: string
          datum: string
          id: string
          odcvicene: boolean
          odcvicene_at: string | null
          odcvicene_by: string | null
          poznamka: string | null
          trenujeme: boolean
          typ: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cas_do: string
          cas_od: string
          created_at?: string
          datum: string
          id?: string
          odcvicene?: boolean
          odcvicene_at?: string | null
          odcvicene_by?: string | null
          poznamka?: string | null
          trenujeme?: boolean
          typ: string
          updated_at?: string
        }
        Update: {
          cas_do?: string
          cas_od?: string
          created_at?: string
          datum?: string
          id?: string
          odcvicene?: boolean
          odcvicene_at?: string | null
          odcvicene_by?: string | null
          poznamka?: string | null
          trenujeme?: boolean
          typ?: string
          updated_at?: string
        }
        Relationships: []
      }
      competition_entries: {
        Row: {
          competition_id: string
          id: string
          profile_id: string
          registered: boolean
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          id?: string
          profile_id: string
          registered?: boolean
        }
        Update: {
          competition_id?: string
          id?: string
          profile_id?: string
          registered?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "competition_entries_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_entries_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_results: {
        Row: {
          category: string | null
          competition_id: string
          created_at: string
          discipline: string
          id: string
          member_id: string
          num_competitors: number | null
          placement: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          competition_id: string
          created_at?: string
          discipline: string
          id?: string
          member_id: string
          num_competitors?: number | null
          placement?: number | null
        }
        Update: {
          category?: string | null
          competition_id?: string
          created_at?: string
          discipline?: string
          id?: string
          member_id?: string
          num_competitors?: number | null
          placement?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "competition_results_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_results_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      competitions: {
        Row: {
          created_at: string
          datum: string
          id: string
          nazov: string
          uventex_event_id: number | null
          uventex_synced_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          datum: string
          id?: string
          nazov: string
          uventex_event_id?: number | null
          uventex_synced_at?: string | null
        }
        Update: {
          created_at?: string
          datum?: string
          id?: string
          nazov?: string
          uventex_event_id?: number | null
          uventex_synced_at?: string | null
        }
        Relationships: []
      }
      exercise_notes: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          member_id: string
          note: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          member_id: string
          note?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          member_id?: string
          note?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_notes_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_competition_categories: {
        Row: {
          category: string
          category_code: string | null
          competition_id: string
          created_at: string
          discipline: string
          id: string
          member_id: string
          num_competitors: number | null
          participants: Json | null
          schedule_day: string | null
          start_order: number | null
          start_time: string | null
          tatami: number | null
        }
        ComputedFields: never
        Insert: {
          category: string
          category_code?: string | null
          competition_id: string
          created_at?: string
          discipline: string
          id?: string
          member_id: string
          num_competitors?: number | null
          participants?: Json | null
          schedule_day?: string | null
          start_order?: number | null
          start_time?: string | null
          tatami?: number | null
        }
        Update: {
          category?: string
          category_code?: string | null
          competition_id?: string
          created_at?: string
          discipline?: string
          id?: string
          member_id?: string
          num_competitors?: number | null
          participants?: Json | null
          schedule_day?: string | null
          start_order?: number | null
          start_time?: string | null
          tatami?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "member_competition_categories_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_competition_categories_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_competition_entries: {
        Row: {
          competition_id: string
          id: string
          member_id: string
          registered: boolean
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          id?: string
          member_id: string
          registered?: boolean
        }
        Update: {
          competition_id?: string
          id?: string
          member_id?: string
          registered?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "member_competition_entries_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_competition_entries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_competition_intents: {
        Row: {
          competition_id: string
          created_at: string
          id: string
          kata: boolean
          kata_goju: boolean
          kata_open: boolean
          kobudo: boolean
          kumite: boolean
          member_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          created_at?: string
          id?: string
          kata?: boolean
          kata_goju?: boolean
          kata_open?: boolean
          kobudo?: boolean
          kumite?: boolean
          member_id: string
          updated_at?: string
        }
        Update: {
          competition_id?: string
          created_at?: string
          id?: string
          kata?: boolean
          kata_goju?: boolean
          kata_open?: boolean
          kobudo?: boolean
          kumite?: boolean
          member_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      members: {
        Row: {
          bronz: number
          created_at: string
          datum_narodenia: string | null
          email: string | null
          id: string
          in_attendance: boolean
          is_competitor: boolean
          is_trainee: boolean
          kata: boolean
          kobudo: boolean
          kumite: boolean
          meno: string
          pohlavie: string | null
          priezvisko: string
          striebro: number
          stupen: string
          updated_at: string
          user_id: string | null
          vaha: number | null
          vyska: number | null
          zlato: number
        }
        ComputedFields: never
        Insert: {
          bronz?: number
          created_at?: string
          datum_narodenia?: string | null
          email?: string | null
          id?: string
          in_attendance?: boolean
          is_competitor?: boolean
          is_trainee?: boolean
          kata?: boolean
          kobudo?: boolean
          kumite?: boolean
          meno?: string
          pohlavie?: string | null
          priezvisko?: string
          striebro?: number
          stupen?: string
          updated_at?: string
          user_id?: string | null
          vaha?: number | null
          vyska?: number | null
          zlato?: number
        }
        Update: {
          bronz?: number
          created_at?: string
          datum_narodenia?: string | null
          email?: string | null
          id?: string
          in_attendance?: boolean
          is_competitor?: boolean
          is_trainee?: boolean
          kata?: boolean
          kobudo?: boolean
          kumite?: boolean
          meno?: string
          pohlavie?: string | null
          priezvisko?: string
          striebro?: number
          stupen?: string
          updated_at?: string
          user_id?: string | null
          vaha?: number | null
          vyska?: number | null
          zlato?: number
        }
        Relationships: []
      }
      notification_prefs: {
        Row: {
          last_sent_date: string | null
          reminder_days: number[]
          reminder_enabled: boolean
          reminder_time: string
          tz_offset_minutes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_sent_date?: string | null
          reminder_days?: number[]
          reminder_enabled?: boolean
          reminder_time?: string
          tz_offset_minutes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          last_sent_date?: string | null
          reminder_days?: number[]
          reminder_enabled?: boolean
          reminder_time?: string
          tz_offset_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          datum_narodenia: string | null
          id: string
          kata: boolean
          kobudo: boolean
          kumite: boolean
          meno: string
          priezvisko: string
          stupen: string
          updated_at: string
          vaha: number | null
          vyska: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          datum_narodenia?: string | null
          id: string
          kata?: boolean
          kobudo?: boolean
          kumite?: boolean
          meno?: string
          priezvisko?: string
          stupen?: string
          updated_at?: string
          vaha?: number | null
          vyska?: number | null
        }
        Update: {
          created_at?: string
          datum_narodenia?: string | null
          id?: string
          kata?: boolean
          kobudo?: boolean
          kumite?: boolean
          meno?: string
          priezvisko?: string
          stupen?: string
          updated_at?: string
          vaha?: number | null
          vyska?: number | null
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_reminders: {
        Row: {
          body: string
          created_at: string
          due_at: string
          id: string
          kind: string
          sent: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          due_at: string
          id?: string
          kind?: string
          sent?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          due_at?: string
          id?: string
          kind?: string
          sent?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      team_competition_results: {
        Row: {
          category: string | null
          category_code: string | null
          competition_id: string
          created_at: string
          discipline: string
          id: string
          members_text: string | null
          num_competitors: number | null
          participants: Json | null
          placement: number | null
          schedule_day: string | null
          start_order: number | null
          start_time: string | null
          tatami: number | null
          team_name: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          category_code?: string | null
          competition_id: string
          created_at?: string
          discipline: string
          id?: string
          members_text?: string | null
          num_competitors?: number | null
          participants?: Json | null
          placement?: number | null
          schedule_day?: string | null
          start_order?: number | null
          start_time?: string | null
          tatami?: number | null
          team_name?: string | null
        }
        Update: {
          category?: string | null
          category_code?: string | null
          competition_id?: string
          created_at?: string
          discipline?: string
          id?: string
          members_text?: string | null
          num_competitors?: number | null
          participants?: Json | null
          placement?: number | null
          schedule_day?: string | null
          start_order?: number | null
          start_time?: string | null
          tatami?: number | null
          team_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_competition_results_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      training_attendance: {
        Row: {
          created_at: string
          id: string
          marked_by: string | null
          member_id: string
          training_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          marked_by?: string | null
          member_id: string
          training_id: string
        }
        Update: {
          created_at?: string
          id?: string
          marked_by?: string | null
          member_id?: string
          training_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_attendance_training_id_fkey"
            columns: ["training_id"]
            isOneToOne: false
            referencedRelation: "club_trainings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workout_plans: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          goal: string | null
          id: string
          member_id: string
          mode: string
          name: string
          plan: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          goal?: string | null
          id?: string
          member_id: string
          mode: string
          name?: string
          plan?: NonNullable<Json>
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          goal?: string | null
          id?: string
          member_id?: string
          mode?: string
          name?: string
          plan?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "workout_plans_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sessions: {
        Row: {
          completed: boolean
          created_at: string
          duration_min: number | null
          goal: string | null
          id: string
          member_id: string
          mode: string
          note: string | null
          performed_at: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          duration_min?: number | null
          goal?: string | null
          id?: string
          member_id: string
          mode: string
          note?: string | null
          performed_at?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          duration_min?: number | null
          goal?: string | null
          id?: string
          member_id?: string
          mode?: string
          note?: string | null
          performed_at?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sets: {
        Row: {
          created_at: string
          done: boolean
          exercise_id: string
          exercise_name: string
          exercise_order: number
          id: string
          muscle_group: string | null
          reps: number | null
          session_id: string
          set_number: number
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          exercise_id: string
          exercise_name: string
          exercise_order?: number
          id?: string
          muscle_group?: string | null
          reps?: number | null
          session_id: string
          set_number?: number
          weight?: number | null
        }
        Update: {
          created_at?: string
          done?: boolean
          exercise_id?: string
          exercise_name?: string
          exercise_order?: number
          id?: string
          muscle_group?: string | null
          reps?: number | null
          session_id?: string
          set_number?: number
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      members_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          bronz: number
          id: string
          is_competitor: boolean
          is_trainee: boolean
          kata: boolean
          kobudo: boolean
          kumite: boolean
          meno: string
          pohlavie: string
          priezvisko: string
          striebro: number
          stupen: string
          vek: number
          zlato: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "member" | "coach" | "trainer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member", "coach", "trainer"],
    },
  },
} as const
