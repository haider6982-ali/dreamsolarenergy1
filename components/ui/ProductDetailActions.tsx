"use client";

import React, { useState } from "react";
import { MessageSquare, Plus, Check, Phone, ShieldCheck, Truck, Wrench } from "lucide-react";
import { Product } from "@/content/products";
import { useCart } from "@/components/providers/CartContext";
import { useQuoteModal } from "@/components/providers/QuoteModalContext";

const WHATSAPP_NUMBER = "923202200884";

export default function ProductDetailActions({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { openModal } = useQuoteModal();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Dream Solar Energy, I want to purchase / inquire about: *${product.name}*\n` +
      `Category: ${product.category}\n` +
      `Quantity: ${quantity}\n` +
      `Price Reference: ${product.price}\n\n` +
      `Please provide current availability and delivery details.`
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="space-y-5">
      {/* Quantity & CTA Buttons */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <label htmlFor="quantity-selector" className="text-xs font-bold uppercase tracking-wider text-solar-muted">
            Quantity:
          </label>
          <div className="inline-flex items-center border border-solar-border rounded-xl bg-white shadow-2xs">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-2 text-solar-muted hover:text-solar-navy transition-colors font-bold text-sm cursor-pointer"
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span id="quantity-selector" className="px-4 text-sm font-mono font-bold text-solar-navy">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="px-3 py-2 text-solar-muted hover:text-solar-navy transition-colors font-bold text-sm cursor-pointer"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Order on WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm px-6 py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Order on WhatsApp</span>
          </a>

          {/* Add to Inquiry Cart */}
          <button
            onClick={handleAddToCart}
            className={`inline-flex items-center justify-center gap-2.5 font-display font-bold text-sm px-6 py-3.5 rounded-xl border transition-all cursor-pointer ${
              added
                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                : "bg-solar-navy hover:bg-solar-deep text-white border-transparent shadow-md"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Added to Inquiry Cart!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-solar-amber" />
                <span>Add to Inquiry Cart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Alternative actions */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-solar-border">
        <a
          href="tel:03202200884"
          className="inline-flex items-center gap-2 text-xs font-semibold text-solar-navy hover:text-solar-gold bg-solar-subtle border border-solar-border px-3.5 py-2 rounded-lg transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-solar-amber" />
          <span>Call: 0320-2200884</span>
        </a>

        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 text-xs font-semibold text-solar-navy hover:text-solar-gold bg-solar-subtle border border-solar-border px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <Wrench className="w-3.5 h-3.5 text-solar-amber" />
          <span>Book Installation Survey</span>
        </button>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-solar-border text-[11px] text-solar-muted">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-solar-emerald shrink-0" />
          <span>100% Genuine Barcodes</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-solar-amber shrink-0" />
          <span>Vehari & Punjab Delivery</span>
        </div>
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-solar-emerald shrink-0" />
          <span>Engineer Installation</span>
        </div>
      </div>
    </div>
  );
}
