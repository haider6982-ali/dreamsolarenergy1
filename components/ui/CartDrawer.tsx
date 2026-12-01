"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  CheckCircle2,
  Phone,
  User,
  CreditCard,
  Truck,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { useCart } from "@/components/providers/CartContext";
import { createOrderAction } from "@/app/actions/orders";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    getWhatsAppCheckoutUrl,
  } = useCart();

  // Multi-step checkout states: 'cart' | 'checkout' | 'success'
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string>("");

  // Checkout form fields
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Vehari");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod"); // 'cod', 'bank_transfer', 'whatsapp'
  const [customerNotes, setCustomerNotes] = useState("");
  const [formError, setFormError] = useState("");

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      // Reset step on close
      setStep("cart");
      setFormError("");
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Calculate rough subtotal if prices have digits
  const estimatedSubtotal = items.reduce((acc, { product, quantity }) => {
    const numeric = parseInt(product.price.replace(/[^0-9]/g, ""), 10) || 0;
    return acc + numeric * quantity;
  }, 0);

  const formattedSubtotal =
    estimatedSubtotal > 0
      ? `Rs. ${estimatedSubtotal.toLocaleString()}`
      : "Daily Wholesale Rate";

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError("Please fill in your name, phone number, and delivery address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim() || "Vehari",
        address: address.trim(),
        items: items.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.image,
          category: product.category,
        })),
        subtotal: formattedSubtotal,
        totalAmount: formattedSubtotal,
        paymentMethod,
        customerNotes: customerNotes.trim() || undefined,
      };

      const res = await createOrderAction(orderPayload);

      if (res.success) {
        setOrderNumber(res.orderNumber);
        setStep("success");
        clearCart();
      } else {
        setFormError("Could not save order. Please try placing your order via WhatsApp.");
      }
    } catch (err: any) {
      console.error("Order submit error:", err);
      setFormError("An unexpected error occurred. Please try again or order on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-solar-deep/60 backdrop-blur-xs transition-opacity animate-fade-in"
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="w-screen max-w-md bg-white border-l border-solar-border shadow-2xl flex flex-col justify-between overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-solar-border flex items-center justify-between bg-solar-subtle/50">
            <div className="flex items-center gap-2.5">
              {step === "checkout" ? (
                <button
                  onClick={() => setStep("cart")}
                  className="p-1 rounded-lg hover:bg-solar-navy/10 text-solar-navy mr-1 cursor-pointer"
                  title="Back to cart"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-solar-deep text-white flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-solar-amber" />
                </div>
              )}
              <div>
                <h2
                  id="cart-drawer-title"
                  className="font-display font-black text-base text-solar-navy leading-tight"
                >
                  {step === "cart" && "Shopping & Inquiry Cart"}
                  {step === "checkout" && "Customer Checkout"}
                  {step === "success" && "Order Confirmed!"}
                </h2>
                <p className="text-[11px] text-solar-muted font-medium">
                  {step === "cart" &&
                    (totalItems === 0
                      ? "Your cart is empty"
                      : `${totalItems} items selected`)}
                  {step === "checkout" && "Enter delivery details"}
                  {step === "success" && `Order Ref #${orderNumber}`}
                </p>
              </div>
            </div>

            <button
              onClick={closeCart}
              className="p-2 rounded-lg text-solar-muted hover:text-solar-navy hover:bg-solar-border/50 transition-colors cursor-pointer"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* STEP 1: CART ITEMS */}
          {step === "cart" && (
            <>
              <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-solar-border">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                    <div className="w-16 h-16 rounded-2xl bg-solar-subtle flex items-center justify-center text-solar-muted mb-4 border border-solar-border">
                      <ShoppingBag className="w-8 h-8 text-solar-muted/60" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-solar-navy mb-1">
                      Your cart is empty
                    </h3>
                    <p className="text-xs text-solar-muted max-w-xs mb-6">
                      Explore our solar inverters, lithium batteries, electric stoves, and water geysers.
                    </p>
                    <button
                      onClick={closeCart}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-solar-navy hover:bg-solar-deep text-white font-display font-semibold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      <span>Explore Products</span>
                      <ArrowRight className="w-3.5 h-3.5 text-solar-amber" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    {items.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="flex items-start gap-3.5 pt-3 first:pt-0"
                      >
                        {/* Thumbnail */}
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={closeCart}
                          className="relative w-18 h-18 rounded-xl bg-solar-alabaster border border-solar-border overflow-hidden shrink-0 group"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-contain p-1 group-hover:scale-105 transition-transform"
                            sizes="72px"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${product.slug}`}
                              onClick={closeCart}
                              className="font-display font-bold text-xs sm:text-sm text-solar-navy hover:text-solar-gold line-clamp-2 transition-colors"
                            >
                              {product.name}
                            </Link>
                            <button
                              onClick={() => removeItem(product.id)}
                              className="text-solar-muted/70 hover:text-red-500 p-1 transition-colors cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-solar-muted bg-solar-subtle px-1.5 py-0.5 rounded">
                              {product.category}
                            </span>
                            <span className="text-xs font-bold text-solar-gold">
                              {product.price}
                            </span>
                          </div>

                          {/* Quantity bar */}
                          <div className="flex items-center justify-between mt-2.5">
                            <div className="inline-flex items-center border border-solar-border rounded-lg bg-white overflow-hidden shadow-2xs">
                              <button
                                onClick={() => updateQuantity(product.id, quantity - 1)}
                                className="p-1 px-2 text-solar-muted hover:text-solar-navy hover:bg-solar-subtle transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-bold font-mono text-solar-navy">
                                {quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(product.id, quantity + 1)}
                                className="p-1 px-2 text-solar-muted hover:text-solar-navy hover:bg-solar-subtle transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-[11px] text-emerald-600 font-medium">
                              In Stock
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cart Footer */}
              {items.length > 0 && (
                <div className="p-5 border-t border-solar-border bg-solar-alabaster space-y-3">
                  <div className="flex items-center justify-between text-xs text-solar-muted">
                    <span>Total Estimate:</span>
                    <span className="font-display font-black text-sm text-solar-navy">
                      {formattedSubtotal}
                    </span>
                  </div>

                  {/* Primary Checkout Button */}
                  <button
                    onClick={() => setStep("checkout")}
                    className="w-full inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-sm px-5 py-3 rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    <span>Proceed to Order Checkout</span>
                    <ArrowRight className="w-4 h-4 text-solar-amber" />
                  </button>

                  {/* Instant WhatsApp Order */}
                  <a
                    href={getWhatsAppCheckoutUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Or Instant Order on WhatsApp</span>
                  </a>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={clearCart}
                      className="text-[11px] text-solar-muted hover:text-red-500 underline transition-colors cursor-pointer"
                    >
                      Clear cart
                    </button>
                    <div className="flex items-center gap-1.5 text-[11px] text-solar-muted">
                      <ShieldCheck className="w-3.5 h-3.5 text-solar-emerald" />
                      <span>100% Genuine Barcodes</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM */}
          {step === "checkout" && (
            <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                    {formError}
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-solar-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Muhammad Tariq"
                      className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    WhatsApp / Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-solar-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0320 2200884"
                      className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
                    />
                  </div>
                  <span className="text-[10px] text-solar-muted mt-0.5 block">
                    Our team will WhatsApp you to verify delivery.
                  </span>
                </div>

                {/* City & Address */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-solar-navy mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Vehari"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-solar-navy mb-1">
                      Delivery Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Shop, Street, Colony..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy"
                    />
                  </div>
                </div>

                {/* Payment Option */}
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1.5">
                    Payment Method
                  </label>
                  <div className="space-y-2">
                    {[
                      {
                        id: "cod",
                        title: "Cash on Delivery (COD)",
                        desc: "Pay when you receive the equipment in Vehari / Punjab",
                        icon: Truck,
                      },
                      {
                        id: "bank_transfer",
                        title: "Direct Bank Transfer",
                        desc: "Meezan Bank / HBL official account",
                        icon: CreditCard,
                      },
                      {
                        id: "whatsapp",
                        title: "Confirm on WhatsApp",
                        desc: "Discuss live rates and pickup options directly",
                        icon: MessageSquare,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const selected = paymentMethod === opt.id;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => setPaymentMethod(opt.id)}
                          className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                            selected
                              ? "border-solar-navy bg-solar-navy/5 shadow-2xs"
                              : "border-solar-navy/10 hover:border-solar-navy/20"
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            checked={selected}
                            onChange={() => setPaymentMethod(opt.id)}
                            className="text-solar-navy cursor-pointer"
                          />
                          <div className="flex-1">
                            <span className="font-bold text-xs text-solar-navy flex items-center gap-1.5">
                              <Icon className="w-3.5 h-3.5 text-solar-amber" />
                              <span>{opt.title}</span>
                            </span>
                            <p className="text-[10px] text-solar-muted mt-0.5">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Notes */}
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="e.g. Call before delivery, need urgent inverter installation..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-solar-navy/15 focus:outline-hidden focus:border-solar-navy text-solar-navy resize-none"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="p-5 border-t border-solar-border bg-solar-alabaster space-y-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-sm px-5 py-3 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-solar-amber" />
                      <span>Recording Order...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-solar-amber" />
                      <span>Confirm & Place Order</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-solar-muted">
                  By ordering, you agree to our verification call from 0320 2200884.
                </p>
              </div>
            </form>
          )}

          {/* STEP 3: ORDER SUCCESS */}
          {step === "success" && (
            <div className="flex-1 flex flex-col justify-between p-6 text-center space-y-6">
              <div className="my-auto space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
                    Order Received Successfully!
                  </span>
                  <h3 className="font-display font-black text-2xl text-solar-navy">
                    Ref #{orderNumber}
                  </h3>
                  <p className="text-xs text-solar-muted max-w-xs mx-auto leading-relaxed pt-1">
                    Thank you, <strong className="text-solar-navy">{customerName}</strong>! Our showroom team has received your order and will contact you via WhatsApp shortly.
                  </p>
                </div>

                <div className="bg-solar-subtle p-4 rounded-2xl border border-solar-border text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-solar-muted">Destination:</span>
                    <strong className="text-solar-navy">{city}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-solar-muted">Payment:</span>
                    <strong className="text-solar-navy uppercase">{paymentMethod.replace(/_/g, " ")}</strong>
                  </div>
                </div>

                <a
                  href={`https://wa.me/923202200884?text=${encodeURIComponent(
                    `Hello Dream Solar Energy, I just placed Order Ref #${orderNumber} for delivery to ${city}. Please confirm order details.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-3 rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Order Confirmation on WhatsApp</span>
                </a>
              </div>

              <button
                onClick={closeCart}
                className="w-full py-2.5 text-xs font-bold text-solar-navy hover:text-solar-deep underline cursor-pointer"
              >
                Continue Browsing Showroom
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
