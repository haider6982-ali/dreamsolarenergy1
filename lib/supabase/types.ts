export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          folder: string;
          icon: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          folder: string;
          icon?: string;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          folder?: string;
          icon?: string;
          display_order?: number;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          category_id: string;
          category_slug: string;
          brand: string;
          tagline: string | null;
          specs: string | null;
          price: string;
          badge: string | null;
          warranty: string | null;
          image_url: string;
          image_fallback_url: string | null;
          features: Json;
          description: string | null;
          in_stock: boolean;
          is_featured: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          category_id: string;
          category_slug: string;
          brand?: string;
          tagline?: string | null;
          specs?: string | null;
          price?: string;
          badge?: string | null;
          warranty?: string | null;
          image_url: string;
          image_fallback_url?: string | null;
          features?: Json;
          description?: string | null;
          in_stock?: boolean;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          category_id?: string;
          category_slug?: string;
          brand?: string;
          tagline?: string | null;
          specs?: string | null;
          price?: string;
          badge?: string | null;
          warranty?: string | null;
          image_url?: string;
          image_fallback_url?: string | null;
          features?: Json;
          description?: string | null;
          in_stock?: boolean;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      solar_packages: {
        Row: {
          id: string;
          package_key: string;
          name: string;
          type: string;
          ideal_for: string | null;
          units_monthly: string | null;
          bill_savings: string | null;
          price_estimate: string | null;
          loads: Json;
          hardware: Json;
          warranty: string | null;
          badge: string | null;
          image_url: string;
          whatsapp_message: string | null;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          package_key: string;
          name: string;
          type: string;
          ideal_for?: string | null;
          units_monthly?: string | null;
          bill_savings?: string | null;
          price_estimate?: string | null;
          loads?: Json;
          hardware?: Json;
          warranty?: string | null;
          badge?: string | null;
          image_url: string;
          whatsapp_message?: string | null;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          package_key?: string;
          name?: string;
          type?: string;
          ideal_for?: string | null;
          units_monthly?: string | null;
          bill_savings?: string | null;
          price_estimate?: string | null;
          loads?: Json;
          hardware?: Json;
          warranty?: string | null;
          badge?: string | null;
          image_url?: string;
          whatsapp_message?: string | null;
          display_order?: number;
          created_at?: string;
        };
      };
      inquiries: {
        Row: {
          id: string;
          source: string;
          customer_name: string | null;
          phone: string;
          area: string | null;
          property_type: string | null;
          system_size: string | null;
          monthly_bill: string | null;
          cart_items: Json | null;
          message: string | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          source?: string;
          customer_name?: string | null;
          phone: string;
          area?: string | null;
          property_type?: string | null;
          system_size?: string | null;
          monthly_bill?: string | null;
          cart_items?: Json | null;
          message?: string | null;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          source?: string;
          customer_name?: string | null;
          phone?: string;
          area?: string | null;
          property_type?: string | null;
          system_size?: string | null;
          monthly_bill?: string | null;
          cart_items?: Json | null;
          message?: string | null;
          status?: string;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_name: string;
          phone: string;
          email: string | null;
          city: string;
          address: string;
          items: Json;
          subtotal: string;
          total_amount: string;
          payment_method: string;
          payment_status: string;
          order_status: string;
          customer_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          customer_name: string;
          phone: string;
          email?: string | null;
          city?: string;
          address: string;
          items?: Json;
          subtotal?: string;
          total_amount?: string;
          payment_method?: string;
          payment_status?: string;
          order_status?: string;
          customer_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          customer_name?: string;
          phone?: string;
          email?: string | null;
          city?: string;
          address?: string;
          items?: Json;
          subtotal?: string;
          total_amount?: string;
          payment_method?: string;
          payment_status?: string;
          order_status?: string;
          customer_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          slug: string;
          title: string;
          system_size: string;
          system_type: string;
          location: string;
          client_name: string | null;
          completion_date: string | null;
          cover_image: string;
          gallery: Json;
          hardware_specs: Json;
          summary: string | null;
          description: string | null;
          is_featured: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          system_size: string;
          system_type?: string;
          location?: string;
          client_name?: string | null;
          completion_date?: string | null;
          cover_image: string;
          gallery?: Json;
          hardware_specs?: Json;
          summary?: string | null;
          description?: string | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          system_size?: string;
          system_type?: string;
          location?: string;
          client_name?: string | null;
          completion_date?: string | null;
          cover_image?: string;
          gallery?: Json;
          hardware_specs?: Json;
          summary?: string | null;
          description?: string | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
        };
      };
      blogs: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string;
          content: string;
          cover_image: string;
          category: string;
          author: string;
          read_time: string;
          is_published: boolean;
          published_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          excerpt: string;
          content: string;
          cover_image: string;
          category?: string;
          author?: string;
          read_time?: string;
          is_published?: boolean;
          published_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          excerpt?: string;
          content?: string;
          cover_image?: string;
          category?: string;
          author?: string;
          read_time?: string;
          is_published?: boolean;
          published_at?: string;
          created_at?: string;
        };
      };
    };
  };
}
