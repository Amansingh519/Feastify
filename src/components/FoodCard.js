"use client";

import React from "react";
import { Star, Clock, Plus, Minus, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function FoodCard({ item }) {
  const { cart, addToCart, updateQuantity } = useCart();

  const cartItem = cart.find((ci) => ci.id === item.id);
  const qty = cartItem ? cartItem.quantity : 0;

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-orange-100 flex flex-col group">
      {/* Image & Badges */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {item.isVeg ? (
            <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center gap-1 shadow-md">
              🟢 Veg
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-red-600 text-white font-bold text-[10px] flex items-center gap-1 shadow-md">
              🔴 Non-Veg
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-gray-900 shadow-md flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          {item.rating || 4.5}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2 mb-1">
            <h3 className="font-black text-gray-900 text-lg leading-snug line-clamp-1">{item.name}</h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-100">
              {item.category}
            </span>
          </div>
          <p className="text-gray-500 text-xs line-clamp-2 mb-4">{item.description}</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-black text-gray-900">₹{item.price}</span>
            <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold bg-gray-50 px-2.5 py-1 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-orange-500" />
              {item.prepTime || "20 mins"}
            </div>
          </div>

          {/* Add to Cart / Quantity Controls */}
          {qty === 0 ? (
            <button
              onClick={() => addToCart(item)}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all hover:scale-[1.02]"
            >
              Add to Cart 🛒
            </button>
          ) : (
            <div className="flex items-center justify-between bg-orange-50 border border-orange-200 rounded-2xl p-1.5">
              <button
                onClick={() => updateQuantity(item.id, -1)}
                className="w-9 h-9 rounded-xl bg-white text-orange-600 shadow-sm flex items-center justify-center font-bold hover:bg-orange-100 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-black text-gray-900 text-base px-3">{qty}</span>
              <button
                onClick={() => updateQuantity(item.id, 1)}
                className="w-9 h-9 rounded-xl bg-orange-500 text-white shadow-sm flex items-center justify-center font-bold hover:bg-orange-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
