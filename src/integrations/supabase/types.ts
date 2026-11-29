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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: string
          target_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          target_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          target_id?: string | null
        }
        Relationships: []
      }
      loyalty_cards: {
        Row: {
          customer_id: string
          last_visit: string | null
          points: number
          points_earned: number
          points_spent: number
          purchase_total: number
          stamps: number
          total_redeemed: number
          total_stamps: number
          updated_at: string
          visits: number
        }
        Insert: {
          customer_id: string
          last_visit?: string | null
          points?: number
          points_earned?: number
          points_spent?: number
          purchase_total?: number
          stamps?: number
          total_redeemed?: number
          total_stamps?: number
          updated_at?: string
          visits?: number
        }
        Update: {
          customer_id?: string
          last_visit?: string | null
          points?: number
          points_earned?: number
          points_spent?: number
          purchase_total?: number
          stamps?: number
          total_redeemed?: number
          total_stamps?: number
          updated_at?: string
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_cards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_events: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          kind: string
          staff_id: string | null
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          kind: string
          staff_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          kind?: string
          staff_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_events_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_events_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      points_transactions: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          points_amount: number
          related_transaction_id: string | null
          transaction_type: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          points_amount: number
          related_transaction_id?: string | null
          transaction_type: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          points_amount?: number
          related_transaction_id?: string | null
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "points_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          consent_at: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          qr_token: string
          username: string | null
        }
        Insert: {
          active?: boolean
          consent_at?: string | null
          created_at?: string
          full_name?: string
          id: string
          phone?: string | null
          qr_token?: string
          username?: string | null
        }
        Update: {
          active?: boolean
          consent_at?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          qr_token?: string
          username?: string | null
        }
        Relationships: []
      }
      purchase_transactions: {
        Row: {
          cashier_id: string
          created_at: string
          customer_id: string
          discount_amount: number
          id: string
          invoice_amount: number
          paid_amount: number
          points_earned: number
          reference_number: string
          request_id: string
        }
        Insert: {
          cashier_id: string
          created_at?: string
          customer_id: string
          discount_amount?: number
          id?: string
          invoice_amount: number
          paid_amount: number
          points_earned: number
          reference_number: string
          request_id: string
        }
        Update: {
          cashier_id?: string
          created_at?: string
          customer_id?: string
          discount_amount?: number
          id?: string
          invoice_amount?: number
          paid_amount?: number
          points_earned?: number
          reference_number?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_transactions_cashier_id_fkey"
            columns: ["cashier_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_redemptions: {
        Row: {
          created_at: string
          customer_id: string
          discount_value: number | null
          expires_at: string
          id: string
          points_deducted: number
          qr_data: string
          redeemed_at: string | null
          redeemed_by: string | null
          redemption_code: string
          refunded_at: string | null
          request_id: string
          reward_description: string
          reward_id: string
          reward_kind: string
          reward_name: string
          status: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          discount_value?: number | null
          expires_at: string
          id?: string
          points_deducted: number
          qr_data: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          redemption_code: string
          refunded_at?: string | null
          request_id: string
          reward_description: string
          reward_id: string
          reward_kind: string
          reward_name: string
          status?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          discount_value?: number | null
          expires_at?: string
          id?: string
          points_deducted?: number
          qr_data?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          redemption_code?: string
          refunded_at?: string | null
          request_id?: string
          reward_description?: string
          reward_id?: string
          reward_kind?: string
          reward_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_redeemed_by_fkey"
            columns: ["redeemed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          active: boolean
          created_at: string
          description: string
          discount_value: number | null
          id: string
          image_url: string | null
          kind: string
          name: string
          points_cost: number
          updated_at: string
          validity_days: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          discount_value?: number | null
          id?: string
          image_url?: string | null
          kind: string
          name: string
          points_cost: number
          updated_at?: string
          validity_days: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          discount_value?: number | null
          id?: string
          image_url?: string | null
          kind?: string
          name?: string
          points_cost?: number
          updated_at?: string
          validity_days?: number
        }
        Relationships: []
      }
      settings: {
        Row: {
          daily_stamp_limit: number
          id: number
          updated_at: string
        }
        Insert: {
          daily_stamp_limit?: number
          id?: number
          updated_at?: string
        }
        Update: {
          daily_stamp_limit?: number
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_stamp: { Args: { _customer: string }; Returns: number }
      admin_customer_page: {
        Args: { _before_created?: string; _before_id?: string; _q?: string }
        Returns: {
          created_at: string
          full_name: string
          id: string
          phone: string
          stamps: number
          total_redeemed: number
        }[]
      }
      admin_exists: { Args: never; Returns: boolean }
      admin_points_customer_page: {
        Args: { _before_created?: string; _before_id?: string; _q?: string }
        Returns: {
          created_at: string
          full_name: string
          id: string
          last_visit: string
          phone: string
          points: number
          points_earned: number
          points_spent: number
          purchase_total: number
          visits: number
        }[]
      }
      admin_points_stats: { Args: never; Returns: Json }
      admin_ranked_customers: {
        Args: {
          _before_created?: string
          _before_id?: string
          _before_score?: number
          _q?: string
          _sort?: string
        }
        Returns: {
          created_at: string
          full_name: string
          id: string
          last_visit: string
          phone: string
          points: number
          points30: number
          purchase_total: number
          sort_score: number
          spend30: number
          visits14: number
          visits30: number
        }[]
      }
      admin_segment_counts: { Args: never; Returns: Json }
      admin_segment_customers: {
        Args: { _offset: number; _q: string; _sort: string }
        Returns: {
          full_name: string
          id: string
          last_visit: string
          phone: string
          points: number
          points30: number
          visits14: number
          visits30: number
        }[]
      }
      admin_stats: { Args: never; Returns: Json }
      claim_first_admin: { Args: never; Returns: boolean }
      consume_voucher: { Args: { _voucher: string }; Returns: Json }
      customer_card_state: {
        Args: never
        Returns: {
          points: number
          updated_at: string
        }[]
      }
      delete_my_customer_data: { Args: never; Returns: undefined }
      find_customer: {
        Args: { _q: string }
        Returns: {
          customer_id: string
          daily_limit: number
          full_name: string
          phone: string
          stamps: number
          today_stamps: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      issue_voucher: {
        Args: { _request: string; _reward: string }
        Returns: Json
      }
      points_staff: { Args: never; Returns: boolean }
      record_purchase: {
        Args: {
          _customer: string
          _discount: number
          _invoice: number
          _reference: string
          _request: string
        }
        Returns: Json
      }
      redeem_reward: { Args: { _customer: string }; Returns: undefined }
      refund_expired_vouchers: { Args: { _customer?: string }; Returns: number }
      rotate_qr: { Args: never; Returns: string }
      save_reward: {
        Args: {
          _active: boolean
          _cost: number
          _days: number
          _description: string
          _discount: number
          _id: string
          _kind: string
          _name: string
        }
        Returns: string
      }
      search_customers: {
        Args: { _q: string }
        Returns: {
          customer_id: string
          daily_limit: number
          full_name: string
          phone: string
          stamps: number
          today_stamps: number
        }[]
      }
      search_points_customers: {
        Args: { _q: string }
        Returns: {
          customer_id: string
          full_name: string
          phone: string
          points: number
        }[]
      }
      set_daily_limit: { Args: { _limit: number }; Returns: undefined }
      verify_voucher: { Args: { _code: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "cashier" | "customer"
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
      app_role: ["admin", "cashier", "customer"],
    },
  },
} as const
