-- ==============================================================================
-- DREAM SOLAR ENERGY - SUPABASE DATABASE SCHEMA & STORAGE SETUP
-- Run this complete SQL script in your Supabase Project -> SQL Editor
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    folder TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Zap',
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);

-- 3. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    category_slug TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'Dream Solar',
    tagline TEXT,
    specs TEXT,
    price TEXT NOT NULL DEFAULT 'Call / Inquire for Daily Rate',
    badge TEXT,
    warranty TEXT DEFAULT 'Official Brand Warranty',
    image_url TEXT NOT NULL,
    image_fallback_url TEXT,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    description TEXT,
    in_stock BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category_slug ON public.products(category_slug);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured);

-- 4. Create Solar Turnkey Packages Table
CREATE TABLE IF NOT EXISTS public.solar_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    ideal_for TEXT,
    units_monthly TEXT,
    bill_savings TEXT,
    price_estimate TEXT,
    loads JSONB NOT NULL DEFAULT '[]'::jsonb,
    hardware JSONB NOT NULL DEFAULT '[]'::jsonb,
    warranty TEXT,
    badge TEXT,
    image_url TEXT NOT NULL,
    whatsapp_message TEXT,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Create Customer Inquiries & Leads Table
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source TEXT NOT NULL DEFAULT 'website', -- 'quote_modal', 'cart_drawer', 'product_page'
    customer_name TEXT,
    phone TEXT NOT NULL,
    area TEXT,
    property_type TEXT,
    system_size TEXT,
    monthly_bill TEXT,
    cart_items JSONB,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'new', -- 'new', 'contacted', 'survey_booked', 'closed'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries(status);

-- 6. Trigger for updated_at on Products
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_products_updated_at ON public.products;
CREATE TRIGGER trigger_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- 7. ROLE PERMISSIONS (GRANT ACCESS TO POSTGRES ROLES)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solar_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Categories Policies
CREATE POLICY "Public categories are readable by everyone"
    ON public.categories FOR SELECT
    USING (true);

CREATE POLICY "Admin can modify categories"
    ON public.categories FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Products Policies
CREATE POLICY "Public products are readable by everyone"
    ON public.products FOR SELECT
    USING (true);

CREATE POLICY "Admin can modify products"
    ON public.products FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Packages Policies
CREATE POLICY "Public packages are readable by everyone"
    ON public.solar_packages FOR SELECT
    USING (true);

CREATE POLICY "Admin can modify packages"
    ON public.solar_packages FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Inquiries Policies
CREATE POLICY "Anyone can submit an inquiry"
    ON public.inquiries FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admin can view and update inquiries"
    ON public.inquiries FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- ==============================================================================
-- STORAGE BUCKET CONFIGURATION (product-images)
-- ==============================================================================

-- Create bucket if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage Policies
CREATE POLICY "Public product images are viewable by everyone"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'product-images');

CREATE POLICY "Authenticated admins can upload product images"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Authenticated admins can update product images"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'product-images');

CREATE POLICY "Authenticated admins can delete product images"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'product-images');
