-- ==============================================================================
-- DREAM SOLAR ENERGY - PHASE 2 SCHEMA MIGRATION
-- Adds Orders, Real Projects Portfolio, and Solar Educational Blog
-- Run this in your Supabase Project -> SQL Editor
-- ==============================================================================

-- 1. Create Customer Orders Table (E-Commerce Checkouts)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    city TEXT NOT NULL DEFAULT 'Vehari',
    address TEXT NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal TEXT NOT NULL DEFAULT '0',
    total_amount TEXT NOT NULL DEFAULT '0',
    payment_method TEXT NOT NULL DEFAULT 'cod', -- 'cod', 'bank_transfer', 'whatsapp'
    payment_status TEXT NOT NULL DEFAULT 'unpaid', -- 'unpaid', 'paid', 'verified'
    order_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'
    customer_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);

-- 2. Create Real Solar Installations / Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    system_size TEXT NOT NULL, -- e.g. '10 kW Three-Phase Hybrid', '25 HP Solar Tubewell'
    system_type TEXT NOT NULL DEFAULT 'residential', -- 'residential', 'commercial', 'agricultural', 'industrial'
    location TEXT NOT NULL DEFAULT 'Vehari, Punjab',
    client_name TEXT,
    completion_date TEXT,
    cover_image TEXT NOT NULL,
    gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    hardware_specs JSONB NOT NULL DEFAULT '[]'::jsonb,
    summary TEXT,
    description TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_type ON public.projects(system_type);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects(is_featured);

-- 3. Create Solar Blog & Articles Table
CREATE TABLE IF NOT EXISTS public.blogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    cover_image TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Solar Guide',
    author TEXT NOT NULL DEFAULT 'Engr. Tariq & Technical Team',
    read_time TEXT NOT NULL DEFAULT '4 min read',
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blogs_slug ON public.blogs(slug);
CREATE INDEX IF NOT EXISTS idx_blogs_published ON public.blogs(is_published, published_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- 5. Role Grants
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- 6. RLS Policies
-- Orders Policies: Anyone can place an order; authenticated admin can manage all orders
CREATE POLICY "Public can insert orders"
    ON public.orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admin can view and manage all orders"
    ON public.orders FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Projects Policies: Everyone can read projects; authenticated admin can modify
CREATE POLICY "Public projects are readable by everyone"
    ON public.projects FOR SELECT
    USING (true);

CREATE POLICY "Admin can modify projects"
    ON public.projects FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Blogs Policies: Everyone can read published blogs; admin can manage all blogs
CREATE POLICY "Public blogs are readable by everyone"
    ON public.blogs FOR SELECT
    USING (true);

CREATE POLICY "Admin can modify blogs"
    ON public.blogs FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
