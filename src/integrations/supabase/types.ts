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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_membership_builds: {
        Row: {
          blueprint: Json | null
          brief: string
          created_at: string
          credit_cost: number
          error: string | null
          id: string
          name: string | null
          published_membership_id: string | null
          ready_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blueprint?: Json | null
          brief: string
          created_at?: string
          credit_cost?: number
          error?: string | null
          id?: string
          name?: string | null
          published_membership_id?: string | null
          ready_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          blueprint?: Json | null
          brief?: string
          created_at?: string
          credit_cost?: number
          error?: string | null
          id?: string
          name?: string | null
          published_membership_id?: string | null
          ready_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_membership_builds_published_membership_id_fkey"
            columns: ["published_membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_accounts: {
        Row: {
          created_at: string
          credits: number
          daily_allowance: number
          last_refresh_on: string
          plan: string
          plan_since: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits?: number
          daily_allowance?: number
          last_refresh_on?: string
          plan?: string
          plan_since?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number
          daily_allowance?: number
          last_refresh_on?: string
          plan?: string
          plan_since?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      event_tickets: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tickets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          location: string | null
          membership_id: string
          starts_at: string
          ticket_price_cents: number
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          location?: string | null
          membership_id: string
          starts_at: string
          ticket_price_cents?: number
          title: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          location?: string | null
          membership_id?: string
          starts_at?: string
          ticket_price_cents?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_request_votes: {
        Row: {
          created_at: string
          id: string
          request_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_request_votes_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "feature_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_requests: {
        Row: {
          created_at: string
          description: string | null
          id: string
          status: Database["public"]["Enums"]["feature_request_status"]
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["feature_request_status"]
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          status?: Database["public"]["Enums"]["feature_request_status"]
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      fundraiser_backers: {
        Row: {
          amount_cents: number
          created_at: string
          fundraiser_id: string
          id: string
          reward_id: string | null
          stripe_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          created_at?: string
          fundraiser_id: string
          id?: string
          reward_id?: string | null
          stripe_session_id?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          fundraiser_id?: string
          id?: string
          reward_id?: string | null
          stripe_session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fundraiser_backers_fundraiser_id_fkey"
            columns: ["fundraiser_id"]
            isOneToOne: false
            referencedRelation: "fundraisers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fundraiser_backers_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "fundraiser_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      fundraiser_rewards: {
        Row: {
          amount_cents: number
          claim_limit: number | null
          created_at: string
          description: string | null
          fundraiser_id: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          claim_limit?: number | null
          created_at?: string
          description?: string | null
          fundraiser_id: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          amount_cents?: number
          claim_limit?: number | null
          created_at?: string
          description?: string | null
          fundraiser_id?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "fundraiser_rewards_fundraiser_id_fkey"
            columns: ["fundraiser_id"]
            isOneToOne: false
            referencedRelation: "fundraisers"
            referencedColumns: ["id"]
          },
        ]
      }
      fundraisers: {
        Row: {
          backer_count: number
          business_name: string | null
          category: string | null
          cover_url: string | null
          created_at: string
          currency: string
          description: string | null
          ends_at: string | null
          goal_cents: number
          id: string
          is_published: boolean
          launch_at: string | null
          owner_id: string
          raised_cents: number
          slug: string
          stripe_account_id: string | null
          tagline: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backer_count?: number
          business_name?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          ends_at?: string | null
          goal_cents?: number
          id?: string
          is_published?: boolean
          launch_at?: string | null
          owner_id: string
          raised_cents?: number
          slug: string
          stripe_account_id?: string | null
          tagline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          backer_count?: number
          business_name?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          ends_at?: string | null
          goal_cents?: number
          id?: string
          is_published?: boolean
          launch_at?: string | null
          owner_id?: string
          raised_cents?: number
          slug?: string
          stripe_account_id?: string | null
          tagline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      members: {
        Row: {
          id: string
          joined_at: string
          membership_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          tier_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          membership_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          membership_id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tier_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "members_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_invites: {
        Row: {
          created_at: string
          invite_url: string | null
          membership_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          invite_url?: string | null
          membership_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          invite_url?: string | null
          membership_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_invites_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: true
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_plans: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          kind: string
          membership_id: string
          perks: string | null
          price_cents: number
          review_note: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          kind?: string
          membership_id: string
          perks?: string | null
          price_cents?: number
          review_note?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          kind?: string
          membership_id?: string
          perks?: string | null
          price_cents?: number
          review_note?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_plans_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_recruitment: {
        Row: {
          description: string
          is_open: boolean
          membership_id: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          is_open?: boolean
          membership_id: string
        }
        Update: {
          description?: string
          is_open?: boolean
          membership_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_recruitment_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: true
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_staff: {
        Row: {
          created_at: string
          id: string
          membership_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          membership_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          membership_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_staff_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_staff_applications: {
        Row: {
          applicant_id: string
          availability: string
          created_at: string
          discord_name: string
          experience: string
          id: string
          membership_id: string
          motivation: string
          review_note: string
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          applicant_id: string
          availability: string
          created_at?: string
          discord_name: string
          experience: string
          id?: string
          membership_id: string
          motivation: string
          review_note?: string
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          applicant_id?: string
          availability?: string
          created_at?: string
          discord_name?: string
          experience?: string
          id?: string
          membership_id?: string
          motivation?: string
          review_note?: string
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_staff_applications_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_staff_invites: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          membership_id: string
          revoked: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          membership_id: string
          revoked?: boolean
          token?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          membership_id?: string
          revoked?: boolean
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_staff_invites_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_staff_messages: {
        Row: {
          body: string | null
          created_at: string
          id: string
          image_url: string | null
          membership_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          membership_id: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          membership_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_staff_messages_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          accent_color: string
          business_name: string | null
          category: string | null
          created_at: string
          description: string | null
          discord_founded_on: string | null
          discord_server_name: string | null
          ends_at: string | null
          id: string
          is_featured: boolean
          launch_at: string | null
          name: string
          owner_id: string
          slug: string
          stripe_account_id: string | null
          tagline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          business_name?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          discord_founded_on?: string | null
          discord_server_name?: string | null
          ends_at?: string | null
          id?: string
          is_featured?: boolean
          launch_at?: string | null
          name: string
          owner_id: string
          slug: string
          stripe_account_id?: string | null
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string
          business_name?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          discord_founded_on?: string | null
          discord_server_name?: string | null
          ends_at?: string | null
          id?: string
          is_featured?: boolean
          launch_at?: string | null
          name?: string
          owner_id?: string
          slug?: string
          stripe_account_id?: string | null
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accent_color: string
          avatar_url: string | null
          banner_style: string
          banner_url: string | null
          bio: string | null
          created_at: string
          custom_links: NonNullable<Json>
          display_name: string | null
          id: string
          onboarded_at: string | null
          social_links: NonNullable<Json>
          username: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          avatar_url?: string | null
          banner_style?: string
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          display_name?: string | null
          id: string
          onboarded_at?: string | null
          social_links?: NonNullable<Json>
          username?: string | null
        }
        Update: {
          accent_color?: string
          avatar_url?: string | null
          banner_style?: string
          banner_url?: string | null
          bio?: string | null
          created_at?: string
          custom_links?: NonNullable<Json>
          display_name?: string | null
          id?: string
          onboarded_at?: string | null
          social_links?: NonNullable<Json>
          username?: string | null
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          is_staff: boolean
          thread_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_staff?: boolean
          thread_id: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_staff?: boolean
          thread_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          created_at: string
          id: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tiers: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_featured: boolean
          membership_id: string
          name: string
          perks: NonNullable<Json>
          price_cents: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          membership_id: string
          name: string
          perks?: NonNullable<Json>
          price_cents?: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_featured?: boolean
          membership_id?: string
          name?: string
          perks?: NonNullable<Json>
          price_cents?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "tiers_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_staff_invite: { Args: { _token: string }; Returns: string }
      get_my_membership_stripe_account: {
        Args: { _mid: string }
        Returns: string
      }
      get_staff_recruitment: {
        Args: { _slug: string }
        Returns: {
          description: string
          discord_server_name: string
          is_open: boolean
          membership_id: string
          name: string
        }[]
      }
      is_membership_editor: {
        Args: { _mid: string; _uid: string }
        Returns: boolean
      }
      is_membership_owner: {
        Args: { _mid: string; _uid: string }
        Returns: boolean
      }
      list_feature_requests: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          description: string
          id: string
          is_mine: boolean
          status: Database["public"]["Enums"]["feature_request_status"]
          title: string
          vote_count: number
          voted_by_me: boolean
        }[]
      }
      review_staff_application: {
        Args: { _application_id: string; _decision: string; _note?: string }
        Returns: undefined
      }
      submit_staff_application: {
        Args: {
          _availability: string
          _discord_name: string
          _experience: string
          _membership_id: string
          _motivation: string
        }
        Returns: string
      }
    }
    Enums: {
      feature_request_status: "under_review" | "in_progress" | "shipped"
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
      feature_request_status: ["under_review", "in_progress", "shipped"],
    },
  },
} as const
