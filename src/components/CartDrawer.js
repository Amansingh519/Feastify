"use client";

import React, { useState } from "react";
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, CheckCircle2, Tag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { mockMenu } from "@/data/mockMenu";
import CheckoutModal from "./CheckoutModal";

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    addToCart,
    menuItems,
    subtotal,
    gst,
    deliveryFee,
    discount,
    grandTotal,
    appliedPromo,
    promoMessage,
    promoMessageType,
    applyPromo,
    removePromo,
  } = useCart();
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [promoInput, setPromoInput] = useState(appliedPromo || "");

  if (!isCartOpen) return null;
  const foodQuantity = cart.reduce(
    (quantity, item) => quantity + (
      ["Pizza", "Burgers", "Biryani", "Indian Thali"].includes(item.category)
        ? item.quantity
        : 0
    ),
    0
  );
  const drinkQuantity = cart.reduce(
    (quantity, item) => quantity + (item.category === "Beverages" ? item.quantity : 0),
    0
  );
  const suggestedDrinks = [
    "Classic Virgin Mint Mojito",
    "Cold Coffee with Vanilla Ice Cream",
    "Masala Chaas (Spiced Buttermilk)",
    "Fresh Lime Soda",
  ]
    .map((name) =>
      menuItems.find((item) => item.name === name) ||
      mockMenu.find((item) => item.name === name)
    )
    .filter((item) => item && item.inStock !== false);

  const applyPromoCode = (code) => {
    const normalizedCode = String(code || "").trim().toUpperCase();
    setPromoInput(normalizedCode);
    return applyPromo(normalizedCode);
  };

  const handlePromoSubmit = (event) => {
    event.preventDefault();
    applyPromoCode(promoInput);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div onClick={() => setIsCartOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="flex h-full max-h-screen w-screen max-w-md flex-col overflow-hidden bg-white shadow-2xl">
          <header className="flex shrink-0 items-center justify-between bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              <h2 className="text-lg font-black">Your Food Cart</h2>
            </div>
            <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-white/20 text-white">
              <X className="h-5 w-5" />
            </button>
          </header>

          <main className="cart-drawer-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3">
            {cart.length === 0 ? (
              <div className="space-y-3 py-16 text-center">
                <span className="text-5xl">🛒</span>
                <h3 className="text-xl font-black text-gray-800">Your cart is empty</h3>
                <p className="text-gray-500 text-sm">Add delicious dishes from the menu to get started!</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50/50 p-3 shadow-sm">
                  <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-sm truncate">{item.name}</h4>
                    <p className="text-orange-600 font-black text-sm mt-0.5">₹{item.price}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center rounded-lg border border-orange-200 bg-white p-1">
                        <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center text-xs font-bold text-orange-600">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-black text-xs px-2">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 rounded bg-orange-500 flex items-center justify-center text-xs font-bold text-white">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="p-2 text-gray-400 hover:text-red-500">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}

            {cart.length > 0 && (
              <>
              {foodQuantity > drinkQuantity && suggestedDrinks.length > 0 && (
                <section className="rounded-2xl border border-orange-100 bg-white p-3">
                  <h3 className="mb-2 text-xs font-black text-gray-900">
                    Complete Your Meal with a Drink 🥤
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {suggestedDrinks.map((drink) => (
                      <article
                        key={drink.id}
                        className="min-w-[108px] flex-1 rounded-xl bg-orange-50 p-2"
                      >
                        <img
                          src={drink.image}
                          alt={drink.name}
                          className="h-14 w-full rounded-lg object-cover"
                        />
                        <p className="mt-1 truncate text-[11px] font-bold text-gray-800" title={drink.name}>
                          {drink.name}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-orange-600">₹{drink.price}</span>
                          <button
                            type="button"
                            onClick={() => addToCart(drink)}
                            className="rounded-lg bg-orange-500 px-2 py-1 text-[10px] font-black text-white hover:bg-orange-600"
                          >
                            + Add
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
              <section className="rounded-2xl border border-orange-100 bg-white p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <Tag className="h-4 w-4 text-orange-500" />
                  <h3 className="text-xs font-black text-gray-900">Apply Promo Code</h3>
                </div>
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        applyPromoCode(promoInput);
                      }
                    }}
                    placeholder="Enter code e.g. FEAST50"
                    aria-label="Promo code"
                    className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-900 uppercase placeholder:normal-case placeholder:font-normal"
                  />
                  <button
                    type="button"
                    onClick={() => applyPromoCode(promoInput)}
                    className="shrink-0 rounded-xl bg-orange-500 px-3 py-2 text-xs font-black text-white transition-colors hover:bg-orange-600"
                  >
                    Apply
                  </button>
                </form>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => applyPromoCode("FEAST50")} className="rounded-full border border-orange-200 bg-orange-50 px-2 py-1 text-[9px] font-black text-orange-700 hover:bg-orange-100">
                    FEAST50 · ₹50 OFF
                  </button>
                  <button type="button" onClick={() => applyPromoCode("ROYAL20")} className="rounded-full border border-orange-200 bg-orange-50 px-2 py-1 text-[9px] font-black text-orange-700 hover:bg-orange-100">
                    ROYAL20 · 20% OFF
                  </button>
                  <button type="button" onClick={() => applyPromoCode("FREEDEL")} className="rounded-full border border-orange-200 bg-orange-50 px-2 py-1 text-[9px] font-black text-orange-700 hover:bg-orange-100">
                    FREEDEL · FREE DELIVERY
                  </button>
                </div>
                {appliedPromo && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50 px-3 py-2 text-[11px] font-black text-emerald-700">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      🎉 {appliedPromo} applied! Saved ₹{discount}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removePromo();
                        setPromoInput("");
                      }}
                      className="underline underline-offset-2"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoMessage && (
                  <p className={`mt-2 text-xs font-bold ${
                    promoMessageType === "error" ? "text-amber-600" : "text-gray-500"
                  }`}>
                    {promoMessageType !== "success" ? promoMessage : ""}
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-gray-200 bg-gray-50 px-3 py-3 text-xs font-medium text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-gray-900">₹{subtotal}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-gray-900">
                    {deliveryFee === 0 ? <span className="text-emerald-600">FREE</span> : `₹${deliveryFee}`}
                  </span>
                </div>
                {appliedPromo && (
                  <div className="mt-1.5 flex justify-between font-bold text-emerald-600">
                    <span>Promo Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="mt-1.5 flex justify-between">
                  <span>GST (5%)</span>
                  <span className="font-bold text-gray-900">₹{gst}</span>
                </div>
              </section>
              </>
            )}
          </main>

          {cart.length > 0 && (
            <footer className="sticky bottom-0 z-20 shrink-0 border-t border-gray-200 bg-inherit px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.12)]">
              <div className="mb-2 flex items-center justify-between font-black text-gray-900">
                <span>Grand Total</span>
                <span className="text-lg text-orange-600">₹{grandTotal}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/30 transition-colors hover:from-orange-600 hover:to-red-600"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </footer>
          )}
        </div>
      </div>

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => {
          setIsCheckoutModalOpen(false);
          setIsCartOpen(false);
        }}
      />
    </div>
  );
}
