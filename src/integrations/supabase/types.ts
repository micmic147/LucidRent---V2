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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      contacts: {
        Row: {
          agency_name: string | null
          contact_role: string | null
          created_at: string
          email: string | null
          full_name: string
          general_notes: string | null
          id: string
          is_broker: boolean
          phone: string | null
          response_speed_rating: number | null
          transparency_rating: number | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          agency_name?: string | null
          contact_role?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          general_notes?: string | null
          id?: string
          is_broker?: boolean
          phone?: string | null
          response_speed_rating?: number | null
          transparency_rating?: number | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          agency_name?: string | null
          contact_role?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          general_notes?: string | null
          id?: string
          is_broker?: boolean
          phone?: string | null
          response_speed_rating?: number | null
          transparency_rating?: number | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      official_cities: {
        Row: {
          city_code: number
          city_name_he: string
          created_at: string
          id: string
          is_active: boolean
        }
        Insert: {
          city_code: number
          city_name_he: string
          created_at?: string
          id?: string
          is_active?: boolean
        }
        Update: {
          city_code?: number
          city_name_he?: string
          created_at?: string
          id?: string
          is_active?: boolean
        }
        Relationships: []
      }
      official_streets: {
        Row: {
          city_code: number
          created_at: string
          id: string
          is_active: boolean
          street_code: number
          street_name_he: string
        }
        Insert: {
          city_code: number
          created_at?: string
          id?: string
          is_active?: boolean
          street_code: number
          street_name_he: string
        }
        Update: {
          city_code?: number
          created_at?: string
          id?: string
          is_active?: boolean
          street_code?: number
          street_name_he?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          onboarding_step: string
          personal_notes: string | null
          phone: string | null
          preferred_cities: string[] | null
          preferred_neighborhoods: string[] | null
          updated_at: string
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          onboarding_step?: string
          personal_notes?: string | null
          phone?: string | null
          preferred_cities?: string[] | null
          preferred_neighborhoods?: string[] | null
          updated_at?: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          onboarding_step?: string
          personal_notes?: string | null
          phone?: string | null
          preferred_cities?: string[] | null
          preferred_neighborhoods?: string[] | null
          updated_at?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          ac_count: number | null
          ac_other_text: string | null
          ac_types: string[] | null
          address: string | null
          arnona_bimonthly: number | null
          asking_rent: number | null
          balcony_area_unknown: boolean | null
          balcony_sqm: number | null
          bathrooms: number | null
          bedrooms: number | null
          boiler_type: string | null
          building_condition_rating: number | null
          city: string | null
          city_code: number | null
          contract_duration_months: number | null
          contract_flexibility_rating: number | null
          cost_per_sqm: number | null
          created_at: string
          created_by: string | null
          created_by_user_id: string | null
          daily_convenience_rating: number | null
          data_completion_percent: number | null
          date_added: string | null
          decision: string | null
          double_glazed_windows: boolean | null
          early_exit_possible: boolean | null
          electricity_estimate: number | null
          elevator_count: number | null
          entry_date: string | null
          family_fit_notes: string | null
          family_score: number | null
          final_match_score: number | null
          floor: number | null
          formatted_address: string | null
          furnished_level: string | null
          geocoded_at: string | null
          geocoding_error_message: string | null
          geocoding_status: string | null
          guarantee_amount: number | null
          guarantee_type: string | null
          handover_protocol_expected: boolean | null
          has_ac: boolean | null
          has_balcony: boolean | null
          has_bars: boolean | null
          has_bathtub: boolean | null
          has_elevator: boolean | null
          has_extension_option: boolean | null
          has_heating: boolean | null
          has_mamad: boolean | null
          has_parking: boolean | null
          has_storage: boolean | null
          heating_type: string | null
          hot_water_speed_rating: number | null
          house_number: string | null
          id: string
          insulation_quality: string | null
          is_favorite: boolean
          is_shortlisted: boolean
          is_top_candidate: boolean
          last_activity_at: string | null
          latitude: number | null
          location_confidence: string | null
          longitude: number | null
          map_visibility: boolean | null
          monthly_rent: number | null
          move_in_costs_notes: string | null
          natural_light_rating: number | null
          near_main_road: boolean | null
          neighborhood: string | null
          next_action: string | null
          next_action_due_date: string | null
          noise_from_street: number | null
          notes: string | null
          overall_condition_rating: number | null
          park_nearby: boolean | null
          parking_availability_area: string | null
          parking_cost: number | null
          parking_type: string | null
          place_id: string | null
          primary_contact_id: string | null
          privacy_rating: number | null
          public_transport_rating: number | null
          quiet_rating: number | null
          red_flag_count: number | null
          risk_score: number | null
          rooms: number | null
          routine_repairs_responsibility: string | null
          safe_balcony: boolean | null
          schools_nearby: boolean | null
          shabbat_elevator_count: number | null
          size_sqm: number | null
          source: string | null
          source_url: string | null
          status: string
          steps_to_entrance: number | null
          street: string | null
          street_code: number | null
          summary_notes: string | null
          title: string
          total_floors_in_building: number | null
          total_monthly_cost: number | null
          true_monthly_cost: number | null
          unanswered_questions_count: number | null
          updated_at: string
          vaad_bayit: number | null
          ventilation_rating: number | null
          water_gas_estimate: number | null
          winter_score: number | null
          within_budget_status: string | null
          workspace_id: string
        }
        Insert: {
          ac_count?: number | null
          ac_other_text?: string | null
          ac_types?: string[] | null
          address?: string | null
          arnona_bimonthly?: number | null
          asking_rent?: number | null
          balcony_area_unknown?: boolean | null
          balcony_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          boiler_type?: string | null
          building_condition_rating?: number | null
          city?: string | null
          city_code?: number | null
          contract_duration_months?: number | null
          contract_flexibility_rating?: number | null
          cost_per_sqm?: number | null
          created_at?: string
          created_by?: string | null
          created_by_user_id?: string | null
          daily_convenience_rating?: number | null
          data_completion_percent?: number | null
          date_added?: string | null
          decision?: string | null
          double_glazed_windows?: boolean | null
          early_exit_possible?: boolean | null
          electricity_estimate?: number | null
          elevator_count?: number | null
          entry_date?: string | null
          family_fit_notes?: string | null
          family_score?: number | null
          final_match_score?: number | null
          floor?: number | null
          formatted_address?: string | null
          furnished_level?: string | null
          geocoded_at?: string | null
          geocoding_error_message?: string | null
          geocoding_status?: string | null
          guarantee_amount?: number | null
          guarantee_type?: string | null
          handover_protocol_expected?: boolean | null
          has_ac?: boolean | null
          has_balcony?: boolean | null
          has_bars?: boolean | null
          has_bathtub?: boolean | null
          has_elevator?: boolean | null
          has_extension_option?: boolean | null
          has_heating?: boolean | null
          has_mamad?: boolean | null
          has_parking?: boolean | null
          has_storage?: boolean | null
          heating_type?: string | null
          hot_water_speed_rating?: number | null
          house_number?: string | null
          id?: string
          insulation_quality?: string | null
          is_favorite?: boolean
          is_shortlisted?: boolean
          is_top_candidate?: boolean
          last_activity_at?: string | null
          latitude?: number | null
          location_confidence?: string | null
          longitude?: number | null
          map_visibility?: boolean | null
          monthly_rent?: number | null
          move_in_costs_notes?: string | null
          natural_light_rating?: number | null
          near_main_road?: boolean | null
          neighborhood?: string | null
          next_action?: string | null
          next_action_due_date?: string | null
          noise_from_street?: number | null
          notes?: string | null
          overall_condition_rating?: number | null
          park_nearby?: boolean | null
          parking_availability_area?: string | null
          parking_cost?: number | null
          parking_type?: string | null
          place_id?: string | null
          primary_contact_id?: string | null
          privacy_rating?: number | null
          public_transport_rating?: number | null
          quiet_rating?: number | null
          red_flag_count?: number | null
          risk_score?: number | null
          rooms?: number | null
          routine_repairs_responsibility?: string | null
          safe_balcony?: boolean | null
          schools_nearby?: boolean | null
          shabbat_elevator_count?: number | null
          size_sqm?: number | null
          source?: string | null
          source_url?: string | null
          status?: string
          steps_to_entrance?: number | null
          street?: string | null
          street_code?: number | null
          summary_notes?: string | null
          title: string
          total_floors_in_building?: number | null
          total_monthly_cost?: number | null
          true_monthly_cost?: number | null
          unanswered_questions_count?: number | null
          updated_at?: string
          vaad_bayit?: number | null
          ventilation_rating?: number | null
          water_gas_estimate?: number | null
          winter_score?: number | null
          within_budget_status?: string | null
          workspace_id: string
        }
        Update: {
          ac_count?: number | null
          ac_other_text?: string | null
          ac_types?: string[] | null
          address?: string | null
          arnona_bimonthly?: number | null
          asking_rent?: number | null
          balcony_area_unknown?: boolean | null
          balcony_sqm?: number | null
          bathrooms?: number | null
          bedrooms?: number | null
          boiler_type?: string | null
          building_condition_rating?: number | null
          city?: string | null
          city_code?: number | null
          contract_duration_months?: number | null
          contract_flexibility_rating?: number | null
          cost_per_sqm?: number | null
          created_at?: string
          created_by?: string | null
          created_by_user_id?: string | null
          daily_convenience_rating?: number | null
          data_completion_percent?: number | null
          date_added?: string | null
          decision?: string | null
          double_glazed_windows?: boolean | null
          early_exit_possible?: boolean | null
          electricity_estimate?: number | null
          elevator_count?: number | null
          entry_date?: string | null
          family_fit_notes?: string | null
          family_score?: number | null
          final_match_score?: number | null
          floor?: number | null
          formatted_address?: string | null
          furnished_level?: string | null
          geocoded_at?: string | null
          geocoding_error_message?: string | null
          geocoding_status?: string | null
          guarantee_amount?: number | null
          guarantee_type?: string | null
          handover_protocol_expected?: boolean | null
          has_ac?: boolean | null
          has_balcony?: boolean | null
          has_bars?: boolean | null
          has_bathtub?: boolean | null
          has_elevator?: boolean | null
          has_extension_option?: boolean | null
          has_heating?: boolean | null
          has_mamad?: boolean | null
          has_parking?: boolean | null
          has_storage?: boolean | null
          heating_type?: string | null
          hot_water_speed_rating?: number | null
          house_number?: string | null
          id?: string
          insulation_quality?: string | null
          is_favorite?: boolean
          is_shortlisted?: boolean
          is_top_candidate?: boolean
          last_activity_at?: string | null
          latitude?: number | null
          location_confidence?: string | null
          longitude?: number | null
          map_visibility?: boolean | null
          monthly_rent?: number | null
          move_in_costs_notes?: string | null
          natural_light_rating?: number | null
          near_main_road?: boolean | null
          neighborhood?: string | null
          next_action?: string | null
          next_action_due_date?: string | null
          noise_from_street?: number | null
          notes?: string | null
          overall_condition_rating?: number | null
          park_nearby?: boolean | null
          parking_availability_area?: string | null
          parking_cost?: number | null
          parking_type?: string | null
          place_id?: string | null
          primary_contact_id?: string | null
          privacy_rating?: number | null
          public_transport_rating?: number | null
          quiet_rating?: number | null
          red_flag_count?: number | null
          risk_score?: number | null
          rooms?: number | null
          routine_repairs_responsibility?: string | null
          safe_balcony?: boolean | null
          schools_nearby?: boolean | null
          shabbat_elevator_count?: number | null
          size_sqm?: number | null
          source?: string | null
          source_url?: string | null
          status?: string
          steps_to_entrance?: number | null
          street?: string | null
          street_code?: number | null
          summary_notes?: string | null
          title?: string
          total_floors_in_building?: number | null
          total_monthly_cost?: number | null
          true_monthly_cost?: number | null
          unanswered_questions_count?: number | null
          updated_at?: string
          vaad_bayit?: number | null
          ventilation_rating?: number | null
          water_gas_estimate?: number | null
          winter_score?: number | null
          within_budget_status?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_primary_contact_fkey"
            columns: ["primary_contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_activity_events: {
        Row: {
          actor_user_id: string | null
          created_at: string
          event_at: string
          event_description_he: string | null
          event_title_he: string
          event_type: string
          id: string
          metadata_json: Json | null
          property_id: string
          workspace_id: string
        }
        Insert: {
          actor_user_id?: string | null
          created_at?: string
          event_at?: string
          event_description_he?: string | null
          event_title_he: string
          event_type: string
          id?: string
          metadata_json?: Json | null
          property_id: string
          workspace_id: string
        }
        Update: {
          actor_user_id?: string | null
          created_at?: string
          event_at?: string
          event_description_he?: string | null
          event_title_he?: string
          event_type?: string
          id?: string
          metadata_json?: Json | null
          property_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_activity_events_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_activity_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_before_signing_items: {
        Row: {
          completed_at: string | null
          completed_by_user_id: string | null
          created_at: string
          id: string
          is_completed: boolean
          is_required: boolean
          item_description_he: string | null
          item_key: string
          item_title_he: string
          notes: string | null
          order_index: number
          property_id: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          completed_at?: string | null
          completed_by_user_id?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          is_required?: boolean
          item_description_he?: string | null
          item_key: string
          item_title_he: string
          notes?: string | null
          order_index?: number
          property_id: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          completed_at?: string | null
          completed_by_user_id?: string | null
          created_at?: string
          id?: string
          is_completed?: boolean
          is_required?: boolean
          item_description_he?: string | null
          item_key?: string
          item_title_he?: string
          notes?: string | null
          order_index?: number
          property_id?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_before_signing_items_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_before_signing_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_contacts: {
        Row: {
          contact_id: string
          contact_type: string | null
          created_at: string
          id: string
          is_primary: boolean
          notes: string | null
          property_id: string
          updated_at: string
        }
        Insert: {
          contact_id: string
          contact_type?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          property_id: string
          updated_at?: string
        }
        Update: {
          contact_id?: string
          contact_type?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          notes?: string | null
          property_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_contacts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_field_definitions: {
        Row: {
          affects_scoring: boolean
          category: string
          created_at: string
          field_type: string
          id: string
          is_active: boolean
          is_builtin: boolean
          is_comparable: boolean
          is_filterable: boolean
          is_required: boolean
          is_visible: boolean
          key_name: string
          label_he: string
          options_json: Json | null
          order_index: number
          show_in_add_form: boolean
          show_in_comparison: boolean
          show_in_detail: boolean
          updated_at: string
          workspace_id: string
        }
        Insert: {
          affects_scoring?: boolean
          category?: string
          created_at?: string
          field_type?: string
          id?: string
          is_active?: boolean
          is_builtin?: boolean
          is_comparable?: boolean
          is_filterable?: boolean
          is_required?: boolean
          is_visible?: boolean
          key_name: string
          label_he: string
          options_json?: Json | null
          order_index?: number
          show_in_add_form?: boolean
          show_in_comparison?: boolean
          show_in_detail?: boolean
          updated_at?: string
          workspace_id: string
        }
        Update: {
          affects_scoring?: boolean
          category?: string
          created_at?: string
          field_type?: string
          id?: string
          is_active?: boolean
          is_builtin?: boolean
          is_comparable?: boolean
          is_filterable?: boolean
          is_required?: boolean
          is_visible?: boolean
          key_name?: string
          label_he?: string
          options_json?: Json | null
          order_index?: number
          show_in_add_form?: boolean
          show_in_comparison?: boolean
          show_in_detail?: boolean
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_field_definitions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_field_values: {
        Row: {
          created_at: string
          field_definition_id: string
          id: string
          property_id: string
          updated_at: string
          value_boolean: boolean | null
          value_date: string | null
          value_json: Json | null
          value_number: number | null
          value_text: string | null
        }
        Insert: {
          created_at?: string
          field_definition_id: string
          id?: string
          property_id: string
          updated_at?: string
          value_boolean?: boolean | null
          value_date?: string | null
          value_json?: Json | null
          value_number?: number | null
          value_text?: string | null
        }
        Update: {
          created_at?: string
          field_definition_id?: string
          id?: string
          property_id?: string
          updated_at?: string
          value_boolean?: boolean | null
          value_date?: string | null
          value_json?: Json | null
          value_number?: number | null
          value_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_field_values_field_definition_id_fkey"
            columns: ["field_definition_id"]
            isOneToOne: false
            referencedRelation: "property_field_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_field_values_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_follow_ups: {
        Row: {
          assigned_to_user_id: string | null
          completed_at: string | null
          created_at: string
          created_by_user_id: string | null
          description_he: string | null
          due_date: string | null
          id: string
          priority: string
          property_id: string
          reminder_type: string
          snoozed_until: string | null
          status: string
          title_he: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          assigned_to_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description_he?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          property_id: string
          reminder_type?: string
          snoozed_until?: string | null
          status?: string
          title_he: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          assigned_to_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description_he?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          property_id?: string
          reminder_type?: string
          snoozed_until?: string | null
          status?: string
          title_he?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_follow_ups_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_follow_ups_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_media: {
        Row: {
          caption: string | null
          created_at: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          is_cover: boolean
          mime_type: string
          order_index: number
          property_id: string
          uploaded_by: string | null
          visit_id: string | null
          workspace_id: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          is_cover?: boolean
          mime_type: string
          order_index?: number
          property_id: string
          uploaded_by?: string | null
          visit_id?: string | null
          workspace_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          is_cover?: boolean
          mime_type?: string
          order_index?: number
          property_id?: string
          uploaded_by?: string | null
          visit_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_media_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_media_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_media_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_questions: {
        Row: {
          answer_text: string | null
          answered: boolean
          answered_by_user_id: string | null
          asked: boolean
          asked_at: string | null
          category: string | null
          created_at: string
          follow_up_note: string | null
          id: string
          is_clarified: boolean
          needs_follow_up: boolean
          property_id: string
          question_text_he: string
          stage: string
          template_id: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          answer_text?: string | null
          answered?: boolean
          answered_by_user_id?: string | null
          asked?: boolean
          asked_at?: string | null
          category?: string | null
          created_at?: string
          follow_up_note?: string | null
          id?: string
          is_clarified?: boolean
          needs_follow_up?: boolean
          property_id: string
          question_text_he: string
          stage: string
          template_id?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          answer_text?: string | null
          answered?: boolean
          answered_by_user_id?: string | null
          asked?: boolean
          asked_at?: string | null
          category?: string | null
          created_at?: string
          follow_up_note?: string | null
          id?: string
          is_clarified?: boolean
          needs_follow_up?: boolean
          property_id?: string
          question_text_he?: string
          stage?: string
          template_id?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_questions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_questions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "question_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_questions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      property_red_flags: {
        Row: {
          created_at: string
          description_he: string | null
          detected_by_user_id: string | null
          id: string
          is_resolved: boolean
          property_id: string
          resolved_note: string | null
          severity: string
          source: string | null
          template_id: string | null
          title_he: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          description_he?: string | null
          detected_by_user_id?: string | null
          id?: string
          is_resolved?: boolean
          property_id: string
          resolved_note?: string | null
          severity?: string
          source?: string | null
          template_id?: string | null
          title_he: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          description_he?: string | null
          detected_by_user_id?: string | null
          id?: string
          is_resolved?: boolean
          property_id?: string
          resolved_note?: string | null
          severity?: string
          source?: string | null
          template_id?: string | null
          title_he?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_red_flags_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_red_flags_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "red_flag_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_red_flags_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      question_templates: {
        Row: {
          applies_to_all: boolean
          category: string | null
          condition_rule: string | null
          created_at: string
          helper_tip_he: string | null
          id: string
          is_active: boolean
          is_required: boolean
          order_index: number
          question_text_he: string
          stage: string
          updated_at: string
        }
        Insert: {
          applies_to_all?: boolean
          category?: string | null
          condition_rule?: string | null
          created_at?: string
          helper_tip_he?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          order_index?: number
          question_text_he: string
          stage: string
          updated_at?: string
        }
        Update: {
          applies_to_all?: boolean
          category?: string | null
          condition_rule?: string | null
          created_at?: string
          helper_tip_he?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          order_index?: number
          question_text_he?: string
          stage?: string
          updated_at?: string
        }
        Relationships: []
      }
      red_flag_templates: {
        Row: {
          category: string | null
          code: string
          created_at: string
          default_severity: string
          description_he: string | null
          id: string
          is_active: boolean
          label_he: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          code: string
          created_at?: string
          default_severity?: string
          description_he?: string | null
          id?: string
          is_active?: boolean
          label_he: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          code?: string
          created_at?: string
          default_severity?: string
          description_he?: string | null
          id?: string
          is_active?: boolean
          label_he?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_property_ratings: {
        Row: {
          created_at: string
          daily_life_fit_score: number | null
          family_fit_personal_score: number | null
          gut_feeling_score: number | null
          id: string
          personal_notes: string | null
          property_id: string
          updated_at: string
          user_id: string
          winter_fit_personal_score: number | null
          workspace_id: string
          would_sign_today: boolean | null
        }
        Insert: {
          created_at?: string
          daily_life_fit_score?: number | null
          family_fit_personal_score?: number | null
          gut_feeling_score?: number | null
          id?: string
          personal_notes?: string | null
          property_id: string
          updated_at?: string
          user_id: string
          winter_fit_personal_score?: number | null
          workspace_id: string
          would_sign_today?: boolean | null
        }
        Update: {
          created_at?: string
          daily_life_fit_score?: number | null
          family_fit_personal_score?: number | null
          gut_feeling_score?: number | null
          id?: string
          personal_notes?: string | null
          property_id?: string
          updated_at?: string
          user_id?: string
          winter_fit_personal_score?: number | null
          workspace_id?: string
          would_sign_today?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "user_property_ratings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_property_ratings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          ac_result: string | null
          cell_reception_result: string | null
          checked_ac_units: boolean | null
          checked_cell_reception: boolean | null
          checked_hot_water: boolean | null
          checked_mamad: boolean | null
          checked_moisture: boolean | null
          checked_noise_standing: boolean | null
          checked_smoke_detector: boolean | null
          checked_toilet_flush: boolean | null
          checked_water_pressure: boolean | null
          checked_windows: boolean | null
          created_at: string
          draft_contract_requested: boolean | null
          id: string
          mamad_result: string | null
          moisture_found: boolean | null
          moisture_notes: string | null
          noise_result: string | null
          overall_impression: number | null
          photos_taken: boolean | null
          property_id: string
          seconds_until_hot_water: number | null
          updated_at: string
          visit_date: string
          visit_notes: string | null
          visit_time: string | null
          visit_type: string | null
          visited_by_user_id: string | null
          water_pressure_result: string | null
          windows_result: string | null
          workspace_id: string
        }
        Insert: {
          ac_result?: string | null
          cell_reception_result?: string | null
          checked_ac_units?: boolean | null
          checked_cell_reception?: boolean | null
          checked_hot_water?: boolean | null
          checked_mamad?: boolean | null
          checked_moisture?: boolean | null
          checked_noise_standing?: boolean | null
          checked_smoke_detector?: boolean | null
          checked_toilet_flush?: boolean | null
          checked_water_pressure?: boolean | null
          checked_windows?: boolean | null
          created_at?: string
          draft_contract_requested?: boolean | null
          id?: string
          mamad_result?: string | null
          moisture_found?: boolean | null
          moisture_notes?: string | null
          noise_result?: string | null
          overall_impression?: number | null
          photos_taken?: boolean | null
          property_id: string
          seconds_until_hot_water?: number | null
          updated_at?: string
          visit_date?: string
          visit_notes?: string | null
          visit_time?: string | null
          visit_type?: string | null
          visited_by_user_id?: string | null
          water_pressure_result?: string | null
          windows_result?: string | null
          workspace_id: string
        }
        Update: {
          ac_result?: string | null
          cell_reception_result?: string | null
          checked_ac_units?: boolean | null
          checked_cell_reception?: boolean | null
          checked_hot_water?: boolean | null
          checked_mamad?: boolean | null
          checked_moisture?: boolean | null
          checked_noise_standing?: boolean | null
          checked_smoke_detector?: boolean | null
          checked_toilet_flush?: boolean | null
          checked_water_pressure?: boolean | null
          checked_windows?: boolean | null
          created_at?: string
          draft_contract_requested?: boolean | null
          id?: string
          mamad_result?: string | null
          moisture_found?: boolean | null
          moisture_notes?: string | null
          noise_result?: string | null
          overall_impression?: number | null
          photos_taken?: boolean | null
          property_id?: string
          seconds_until_hot_water?: number | null
          updated_at?: string
          visit_date?: string
          visit_notes?: string | null
          visit_time?: string | null
          visit_type?: string | null
          visited_by_user_id?: string | null
          water_pressure_result?: string | null
          windows_result?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          id: string
          invitation_status: string
          invited_email: string | null
          invited_nickname: string | null
          joined_at: string | null
          role: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invitation_status?: string
          invited_email?: string | null
          invited_nickname?: string | null
          joined_at?: string | null
          role?: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invitation_status?: string
          invited_email?: string | null
          invited_nickname?: string | null
          joined_at?: string | null
          role?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_preferences: {
        Row: {
          bathtub_preferred: boolean
          borderline_budget: number | null
          created_at: string
          deal_breakers_notes: string | null
          elevator_required: boolean
          id: string
          mamad_required: boolean
          max_budget: number | null
          minimum_bedrooms: number | null
          minimum_size_sqm: number | null
          parking_required: boolean
          preferred_cities: string[] | null
          preferred_neighborhoods: string[] | null
          updated_at: string
          weight_family: number
          weight_light: number
          weight_location: number
          weight_price: number
          weight_quiet: number
          weight_safety: number
          weight_size_layout: number
          weight_winter: number
          winter_readiness_important: boolean
          workspace_id: string
        }
        Insert: {
          bathtub_preferred?: boolean
          borderline_budget?: number | null
          created_at?: string
          deal_breakers_notes?: string | null
          elevator_required?: boolean
          id?: string
          mamad_required?: boolean
          max_budget?: number | null
          minimum_bedrooms?: number | null
          minimum_size_sqm?: number | null
          parking_required?: boolean
          preferred_cities?: string[] | null
          preferred_neighborhoods?: string[] | null
          updated_at?: string
          weight_family?: number
          weight_light?: number
          weight_location?: number
          weight_price?: number
          weight_quiet?: number
          weight_safety?: number
          weight_size_layout?: number
          weight_winter?: number
          winter_readiness_important?: boolean
          workspace_id: string
        }
        Update: {
          bathtub_preferred?: boolean
          borderline_budget?: number | null
          created_at?: string
          deal_breakers_notes?: string | null
          elevator_required?: boolean
          id?: string
          mamad_required?: boolean
          max_budget?: number | null
          minimum_bedrooms?: number | null
          minimum_size_sqm?: number | null
          parking_required?: boolean
          preferred_cities?: string[] | null
          preferred_neighborhoods?: string[] | null
          updated_at?: string
          weight_family?: number
          weight_light?: number
          weight_location?: number
          weight_price?: number
          weight_quiet?: number
          weight_safety?: number
          weight_size_layout?: number
          weight_winter?: number
          winter_readiness_important?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_preferences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          area_focus: string | null
          city_focus: string | null
          created_at: string
          id: string
          is_archived: boolean
          name: string
          notes: string | null
          owner_user_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          area_focus?: string | null
          city_focus?: string | null
          created_at?: string
          id?: string
          is_archived?: boolean
          name: string
          notes?: string | null
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          area_focus?: string | null
          city_focus?: string | null
          created_at?: string
          id?: string
          is_archived?: boolean
          name?: string
          notes?: string | null
          owner_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      ensure_current_user_workspace: { Args: never; Returns: string }
      is_workspace_member: {
        Args: { _user_id: string; _workspace_id: string }
        Returns: boolean
      }
      is_workspace_owner: {
        Args: { _user_id: string; _workspace_id: string }
        Returns: boolean
      }
      seed_builtin_field_definitions: {
        Args: { _workspace_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
