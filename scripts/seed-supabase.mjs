#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

// Load environment variables
dotenv.config({ path: path.join(ROOT, ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("❌ Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local to run the seed script.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function runSeed() {
  console.log("🌱 Starting Dream Solar Supabase Seed Process...");

  // 1. Read local JSON data
  const catalogPath = path.join(ROOT, "content", "products.json");
  if (!fs.existsSync(catalogPath)) {
    console.error("❌ products.json not found at:", catalogPath);
    process.exit(1);
  }
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));

  // 2. Ensure Storage Bucket exists
  console.log("📦 Checking/Creating storage bucket: product-images...");
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some((b) => b.name === "product-images");
  if (!bucketExists) {
    const { error: bErr } = await supabase.storage.createBucket("product-images", {
      public: true,
    });
    if (bErr) console.warn("Bucket creation warning:", bErr.message);
  }

  // 3. Seed Categories
  console.log(`📁 Seeding ${catalog.categories.length} categories...`);
  const categoryMap = new Map(); // slug -> UUID

  for (let i = 0; i < catalog.categories.length; i++) {
    const cat = catalog.categories[i];
    const { data, error } = await supabase
      .from("categories")
      .upsert(
        {
          name: cat.name,
          slug: cat.slug,
          folder: cat.folder,
          icon: cat.icon || "Zap",
          display_order: i,
        },
        { onConflict: "slug" }
      )
      .select("id, slug")
      .single();

    if (error) {
      console.error(`Failed to upsert category ${cat.name}:`, error.message);
    } else {
      categoryMap.set(data.slug, data.id);
      console.log(`  ✓ Category: ${cat.name} (${data.id})`);
    }
  }

  // 4. Seed Products & Optionally Upload Images
  console.log(`🛒 Seeding ${catalog.products.length} products...`);
  for (let i = 0; i < catalog.products.length; i++) {
    const prod = catalog.products[i];
    const categoryId = categoryMap.get(prod.categorySlug);

    if (!categoryId) {
      console.warn(`  ⚠️ Skipping ${prod.name}: Category ID not found for ${prod.categorySlug}`);
      continue;
    }

    let imageUrl = prod.image;
    let imageFallbackUrl = prod.imageFallback;

    // Check if we should upload image to Supabase Storage
    const localImgPath = path.join(ROOT, "public", prod.image.replace(/^\//, ""));
    if (fs.existsSync(localImgPath)) {
      const fileBuffer = fs.readFileSync(localImgPath);
      const ext = path.extname(localImgPath);
      const storageKey = `catalog/studio-${prod.slug}${ext}`;

      const { data: uploadData, error: upErr } = await supabase.storage
        .from("product-images")
        .upload(storageKey, fileBuffer, {
          contentType: ext === ".webp" ? "image/webp" : "image/jpeg",
          upsert: true,
        });

      if (!upErr) {
        const { data: publicUrlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(storageKey);
        imageUrl = publicUrlData.publicUrl;
      }
    }

    const { error: prodErr } = await supabase.from("products").upsert(
      {
        slug: prod.slug,
        name: prod.name,
        category_id: categoryId,
        category_slug: prod.categorySlug,
        brand: prod.brand || "Dream Solar",
        tagline: prod.tagline || "",
        specs: prod.specs || "",
        price: prod.price || "Call / Inquire for Daily Rate",
        badge: prod.badge || "",
        warranty: prod.warranty || "Official Brand Warranty",
        image_url: imageUrl,
        image_fallback_url: imageFallbackUrl,
        features: prod.features || [],
        description: prod.description || "",
        in_stock: true,
        is_featured: i < 6,
        display_order: i,
      },
      { onConflict: "slug" }
    );

    if (prodErr) {
      console.error(`  ❌ Failed to upsert product ${prod.name}:`, prodErr.message);
    } else {
      console.log(`  ✓ Product [${i + 1}/${catalog.products.length}]: ${prod.name}`);
    }
  }

  // 5. Seed Turnkey Solar Packages
  console.log("⚡ Seeding Turnkey Solar Packages...");
  const packagesList = [
    {
      package_key: "pkg-4kw",
      name: "4 kW Home Solar System",
      type: "Hybrid / On-Grid",
      ideal_for: "3 to 5 Marla Homes",
      units_monthly: "450 – 520 Units / Month",
      bill_savings: "Rs. 25,000 – 30,000 / mo",
      price_estimate: "Rs. 650,000 (Turnkey)",
      loads: [
        "1 Inverter AC (1.5 Ton)",
        "1 Refrigerator",
        "1 Water Motor (0.5 – 1 HP)",
        "4–5 Ceiling Fans & LED Lights",
      ],
      hardware: [
        "7x Tier-1 585W N-Type Solar Panels",
        "Knox / Inverex 4kW Smart Hybrid Inverter",
        "Galvanized Heavy-Gauge L2 Structure",
        "Complete DC/AC Breakers, SPDs & Copper Wiring",
      ],
      warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
      badge: "Budget Friendly",
      image_url: "/images/pkg-4kw-rooftop.jpg",
      whatsapp_message: "Hello Dream Solar Energy, I am interested in the 4 kW Home Solar Package.",
      display_order: 1,
    },
    {
      package_key: "pkg-6kw",
      name: "6 kW Family Solar System",
      type: "Hybrid with Battery Backup",
      ideal_for: "5 to 10 Marla Homes",
      units_monthly: "720 – 850 Units / Month",
      bill_savings: "Rs. 42,000 – 50,000 / mo",
      price_estimate: "Rs. 980,000 (Turnkey)",
      loads: [
        "2 Inverter ACs (Day time)",
        "1 Inverter AC + Refrigerator (Night time)",
        "Complete Home Lighting & Fans",
        "Washing Machine & Iron",
      ],
      hardware: [
        "10x Tier-1 585W N-Type Solar Panels",
        "Knox / Fronus 6kW Hybrid Inverter",
        "Lithium LiFePO4 or Tubular Battery Bank",
        "Custom Elevated Galvanized Structure",
      ],
      warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
      badge: "Most Popular",
      image_url: "/images/pkg-6kw-rooftop.jpg",
      whatsapp_message: "Hello Dream Solar Energy, I would like details and pricing for the 6 kW Family Solar System.",
      display_order: 2,
    },
    {
      package_key: "pkg-8kw",
      name: "8 kW High-Comfort Solar System",
      type: "Three-Phase Hybrid / Net-Metered",
      ideal_for: "10 Marla to 1 Kanal Homes",
      units_monthly: "1,000 – 1,150 Units / Month",
      bill_savings: "Rs. 60,000 – 70,000 / mo",
      price_estimate: "Rs. 1,280,000 (Turnkey)",
      loads: [
        "2–3 Inverter ACs running simultaneously",
        "Full household appliances 24/7 without tripping",
        "Heavy water pump (1.5 HP)",
        "Net metering export to MEPCO (Green Meter)",
      ],
      hardware: [
        "14x Tier-1 585W N-Type Solar Panels",
        "Knox / Inverex 8kW Three-Phase Hybrid Inverter",
        "Heavy wind-resistant rooftop framing",
        "Full MEPCO Green Meter documentation support",
      ],
      warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
      badge: "High Performance",
      image_url: "/images/pkg-8kw-rooftop.jpg",
      whatsapp_message: "Hello Dream Solar Energy, please provide information for the 8 kW Solar System.",
      display_order: 3,
    },
    {
      package_key: "pkg-10kw",
      name: "10 kW Turnkey Solar System",
      type: "Three-Phase Net-Metered",
      ideal_for: "1 Kanal Homes & Commercial Plazas",
      units_monthly: "1,350 – 1,500 Units / Month",
      bill_savings: "Rs. 80,000 – 95,000 / mo",
      price_estimate: "Rs. 1,620,000 (Turnkey)",
      loads: [
        "3–4 Inverter ACs simultaneously",
        "Deep freezers & double-door refrigerators",
        "Water filtration / tube well pump",
        "Generates extra units to sell back to MEPCO",
      ],
      hardware: [
        "18x Tier-1 585W Monocrystalline Panels",
        "10kW Three-Phase Smart Inverter",
        "High-density Lithium Battery or Tubular Bank",
        "Complete MEPCO Net-Metering Package",
      ],
      warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
      badge: "Zero Bill Solution",
      image_url: "/images/commercial-solar.jpg",
      whatsapp_message: "Hello Dream Solar Energy, I want a quote for a 10 kW Turnkey Solar System.",
      display_order: 4,
    },
  ];

  for (const pkg of packagesList) {
    const { error: pkgErr } = await supabase.from("solar_packages").upsert(
      pkg,
      { onConflict: "package_key" }
    );
    if (pkgErr) {
      console.error(`  ❌ Failed package ${pkg.name}:`, pkgErr.message);
    } else {
      console.log(`  ✓ Package: ${pkg.name}`);
    }
  }

  console.log("🎉 Supabase Database Seed Completed Successfully!");
}

runSeed().catch((e) => {
  console.error("Unhandled error in seed:", e);
  process.exit(1);
});
