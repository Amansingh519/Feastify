"use client";

import React, { useState, useEffect } from "react";
import { X, Star, Clock, Plus, Minus, Flame } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function FoodDetailModal({ item, isOpen, onClose }) {
  const { cart, addToCart } = useCart();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const handleAddToCartClick = (e) => {
    e.stopPropagation();
    for (let i = 0; i < qty; i++) {
      addToCart(item);
    }
    onClose();
  };

  const ingredientsList = item.ingredients || [
    "Fresh Ingredients",
    "Chef's Secret Spices",
    "Premium Quality Produce",
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-orange-100 flex flex-col max-h-[90vh]"
      >
        {/* Header Image & Badges */}
        <div className="relative h-64 sm:h-72 w-full bg-gray-100 flex-shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur-md text-gray-800 shadow-md flex items-center justify-center hover:bg-orange-50 hover:text-orange-600 transition-all z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-4 left-4 flex gap-2">
            {item.isVeg ? (
              <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 shadow-md">
                🟢 Veg
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-red-600 text-white font-bold text-xs flex items-center gap-1 shadow-md">
                🔴 Non-Veg
              </span>
            )}
            {item.inStock === false && (
              <span className="px-3 py-1 rounded-full bg-gray-900/90 text-white font-bold text-xs shadow-md">
                Out of Stock
              </span>
            )}
          </div>

          <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
            <div>
              <span className="text-xs font-bold px-3 py-1 rounded-xl bg-orange-500 text-white shadow-md uppercase tracking-wider">
                {item.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 drop-shadow-md leading-tight">
                {item.name}
              </h2>
            </div>
            <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl text-sm font-bold text-gray-900 shadow-md flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{item.rating || 4.5}</span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-orange-50/60 p-4 rounded-2xl border border-orange-100">
            <div>
              <span className="text-xs text-gray-500 font-semibold block">Price</span>
              <span className="text-3xl font-black text-gray-900">₹{item.price}</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-orange-100">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-bold text-gray-700">{item.prepTime || "20 mins"} prep</span>
            </div>
            {item.nutrition && (
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-orange-100">
                <Flame className="w-4 h-4 text-red-500" />
                <span className="text-xs font-bold text-gray-700">{item.nutrition}</span>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">About this dish</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              {item.fullDescription || item.description}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
              🌿 What's Inside / Key Ingredients
            </h3>
            <div className="flex flex-wrap gap-2">
              {ingredientsList.map((ing, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-200 flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                  {ing}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-white border-t border-orange-100 flex items-center gap-4 flex-shrink-0">
          {item.inStock === false ? (
            <p className="flex-1 text-center font-bold text-gray-500">This dish is currently unavailable.</p>
          ) : (
          <>
          <div className="flex items-center border border-gray-200 rounded-2xl p-1 bg-gray-50">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-xl bg-white text-gray-700 shadow-sm flex items-center justify-center font-bold hover:bg-gray-100 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-black text-gray-900 text-base px-4">{qty}</span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="w-10 h-10 rounded-xl bg-orange-500 text-white shadow-sm flex items-center justify-center font-bold hover:bg-orange-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleAddToCartClick}
            className="flex-1 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-base rounded-2xl shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          >
            <span>Add to Cart — ₹{item.price * qty}</span>
          </button>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
