import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Award,
} from "lucide-react";
import {
  fetchProductBySlug,
  fetchRelatedProducts,
} from "@/lib/data/products";
import ProductDetailActions from "@/components/ui/ProductDetailActions";
import ProductCard from "@/components/ui/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | Dream Solar Energy",
    };
  }

  return {
    title: `${product.name} | Dream Solar Energy Vehari`,
    description: `${product.tagline}. ${product.description.slice(0, 150)}... Authorized distributor in South Punjab.`,
    openGraph: {
      title: `${product.name} - Dream Solar Energy`,
      description: product.description,
      images: [
        {
          url: product.image,
          width: 1000,
          height: 1000,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await fetchRelatedProducts(product, 4);

  // Structured Data Schema for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": `https://dreamsolarenergy.com${product.image}`,
    "description": product.description,
    "brand": {
      "@type": "Brand",
      "name": product.brand,
    },
    "category": product.category,
    "offers": {
      "@type": "Offer",
      "availability": "https://schema.org/InStock",
      "priceCurrency": "PKR",
      "price": product.price.replace(/[^0-9]/g, "") || "0",
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": "Dream Solar Energy",
      },
    },
  };

  return (
    <div className="bg-solar-alabaster min-h-screen pt-24 pb-16">
      {/* Schema.org JSON-LD Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-solar-muted py-3 mb-6 overflow-x-auto no-scrollbar">
          <Link href="/" className="hover:text-solar-navy transition-colors shrink-0">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-solar-border shrink-0" />
          <Link href="/products" className="hover:text-solar-navy transition-colors shrink-0">
            Products
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-solar-border shrink-0" />
          <Link
            href={`/products/category/${product.categorySlug}`}
            className="hover:text-solar-navy transition-colors shrink-0 uppercase tracking-wider font-semibold text-[11px]"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-solar-border shrink-0" />
          <span className="text-solar-navy font-bold truncate max-w-xs">{product.name}</span>
        </nav>

        {/* Main Product Two-Column Display */}
        <div className="bg-white border border-solar-border rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Visual Showcase */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative aspect-square w-full rounded-2xl bg-white border border-solar-border overflow-hidden p-6 sm:p-8 flex items-center justify-center shadow-xs">
                {product.badge && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="inline-flex items-center gap-1.5 bg-solar-deep text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-solar-amber" />
                      {product.badge}
                    </span>
                  </div>
                )}

                <div className="absolute top-4 right-4 z-10">
                  <span className="bg-solar-subtle border border-solar-border text-solar-navy text-xs font-bold px-2.5 py-1 rounded-lg">
                    {product.brand}
                  </span>
                </div>

                <div className="relative w-full h-full flex items-center justify-center">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-contain p-2"
                  />
                </div>
              </div>

              {/* Quality & Authenticity Guarantee callout */}
              <div className="bg-solar-subtle/80 border border-solar-border rounded-2xl p-4 flex items-center gap-3">
                <ShieldCheck className="w-7 h-7 text-solar-emerald shrink-0" />
                <div className="text-xs">
                  <p className="font-bold text-solar-navy">100% Guaranteed Genuine</p>
                  <p className="text-solar-muted">
                    Every piece features verified factory barcodes and authentic brand warranties.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Information & Actions */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-solar-gold mb-2">
                  <span>{product.category}</span>
                  <span>•</span>
                  <span>Brand: {product.brand}</span>
                </div>

                <h1 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl text-solar-navy tracking-tight leading-tight">
                  {product.name}
                </h1>

                <p className="font-sans text-sm sm:text-base text-solar-muted font-medium mt-2 leading-relaxed">
                  {product.tagline}
                </p>

                {/* Price & Stock Banner */}
                <div className="mt-5 p-4 rounded-2xl bg-solar-alabaster border border-solar-border flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-solar-muted uppercase tracking-wider block">
                      Estimated Rate
                    </span>
                    <span className="font-display font-black text-2xl sm:text-3xl text-solar-navy">
                      {product.price}
                    </span>
                    <p className="text-[10px] text-solar-muted mt-0.5">
                      *Price may vary with currency/tax. Inquire for today&apos;s lowest rate.
                    </p>
                  </div>

                  <div className="flex flex-col items-end">
                    {product.inStock !== false ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        In Stock (Vehari Showroom)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold rounded-full">
                        Out of Stock (Check WhatsApp)
                      </span>
                    )}
                    <span className="text-[11px] text-solar-muted font-medium mt-1">
                      Warranty: {product.warranty}
                    </span>
                  </div>
                </div>

                {/* Key Specs Highlights */}
                <div className="mt-6">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-solar-navy mb-2.5">
                    Key Specifications:
                  </h2>
                  <div className="bg-white border border-solar-border rounded-xl p-3.5 text-xs text-solar-navy font-mono font-medium leading-relaxed">
                    {product.specs}
                  </div>
                </div>

                {/* Feature Bullets */}
                <div className="mt-6">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-solar-navy mb-3">
                    Product Features & Highlights:
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {product.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-solar-navy">
                        <CheckCircle2 className="w-4 h-4 text-solar-emerald shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons (Client Component) */}
              <ProductDetailActions product={product} />
            </div>
          </div>
        </div>

        {/* Detailed Tabs Section */}
        <div className="bg-white border border-solar-border rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs mb-12">
          <div className="max-w-4xl space-y-8">
            <div>
              <h2 className="font-display font-black text-xl text-solar-navy tracking-tight mb-3">
                Product Description & Engineering Overview
              </h2>
              <p className="text-sm sm:text-base text-solar-muted leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="pt-6 border-t border-solar-border grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-display font-bold text-base text-solar-navy mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-solar-amber" />
                  <span>Warranty & Support Terms</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-solar-muted leading-relaxed">
                  <li>• <strong>Warranty Coverage:</strong> {product.warranty}</li>
                  <li>• Official brand warranty backed by manufacturer service centers.</li>
                  <li>• Dream Solar Energy Vehari branch handles full claim facilitation.</li>
                  <li>• 100% authentic scannable barcodes verify genuine components.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-solar-navy mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-solar-amber" />
                  <span>Delivery & Installation</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-solar-muted leading-relaxed">
                  <li>• Same-day pickup from Allama Iqbal Road, Vehari showroom.</li>
                  <li>• Rapid doorstep dispatch across Burewala, Mailsi, Multan, and Punjab.</li>
                  <li>• Professional certified solar engineer installation available.</li>
                  <li>• Free rooftop shade and load calculation consultation.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
                  Similar Equipment
                </span>
                <h2 className="font-display font-black text-2xl text-solar-navy">
                  Related in {product.category}
                </h2>
              </div>
              <Link
                href={`/products/category/${product.categorySlug}`}
                className="text-xs font-bold text-solar-navy hover:text-solar-gold transition-colors flex items-center gap-1"
              >
                <span>View all in category</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
