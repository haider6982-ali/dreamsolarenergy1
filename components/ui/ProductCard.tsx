"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Plus, Check } from "lucide-react";
import { Product } from "@/content/products";
import { useCart } from "@/components/providers/CartContext";

const WHATSAPP_NUMBER = "923202200884";

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Dream Solar Energy, I would like to inquire about the price, availability, and specs for: *${product.name}* (${product.price}).`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="group bg-white border border-solar-border rounded-2xl overflow-hidden shadow-2xs hover:border-solar-navy/30 hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Compact Image Canvas */}
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[4/3] w-full bg-white overflow-hidden p-2.5 border-b border-solar-border/60"
        >
          {/* Compact Featured/Badge Pill */}
          {product.badge && (
            <div className="absolute top-2 left-2 z-10">
              <span className="inline-flex items-center gap-1 bg-solar-navy/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-2xs">
                <span className="w-1 h-1 rounded-full bg-solar-amber" />
                {product.badge}
              </span>
            </div>
          )}

          {/* Product Image */}
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
              className="object-contain p-1 group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        </Link>

        {/* Compact Content Area */}
        <div className="p-3 sm:p-3.5 space-y-1.5">
          {/* Brand & Stock */}
          <div className="flex items-center justify-between text-[10px] text-solar-muted">
            <span className="font-bold uppercase tracking-wider text-solar-gold truncate pr-2">
              {product.brand}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              In Stock
            </span>
          </div>

          {/* Product Title */}
          <Link
            href={`/products/${product.slug}`}
            className="block font-display font-bold text-xs sm:text-[13px] text-solar-navy hover:text-solar-gold transition-colors line-clamp-2 leading-snug min-h-[2.25rem]"
          >
            {product.name}
          </Link>

          {/* Single-line Spec Summary */}
          <p className="text-[11px] text-solar-muted line-clamp-1">
            {product.specs}
          </p>

          {/* Price Tag & Warranty */}
          <div className="pt-2 border-t border-solar-border/60 flex items-baseline justify-between gap-1.5">
            <span className="font-display font-black text-sm text-solar-navy">
              {product.price}
            </span>
            <span className="text-[10px] font-medium text-solar-muted truncate">
              {product.warranty.split("•")[0]}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Action Bar */}
      <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-0 flex items-center gap-1.5">
        <button
          onClick={handleAddToCart}
          className={`flex-1 inline-flex items-center justify-center gap-1 font-display font-bold text-[11px] py-2 px-2.5 rounded-xl border transition-all cursor-pointer ${
            justAdded
              ? "bg-emerald-50 text-emerald-700 border-emerald-300"
              : "bg-solar-navy hover:bg-solar-deep text-white border-transparent shadow-2xs"
          }`}
          title="Add to Cart"
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5 text-solar-amber" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl shadow-2xs transition-colors shrink-0"
          title="Order or inquire directly on WhatsApp"
          aria-label={`Inquire on WhatsApp about ${product.name}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
