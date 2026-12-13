"use client";

import React, { useRef, useState } from "react";
import { Star, Clock, Plus, Minus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import FoodDetailModal from "./FoodDetailModal";

export default function FoodCard({ item }) {
  const { cart, addToCart, updateQuantity } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPreviewVideoPlaying, setIsPreviewVideoPlaying] = useState(false);
  const videoRef = useRef(null);

  const cartItem = cart.find((ci) => ci.id === item.id);
  const qty = cartItem ? cartItem.quantity : 0;

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (item.previewVideoUrl && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPreviewVideoPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(item);
  };

  const handleMinus = (e) => {
    e.stopPropagation();
    updateQuantity(item.id, -1);
  };

  const handlePlus = (e) => {
    e.stopPropagation();
    updateQuantity(item.id, 1);
  };

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all border border-orange-100 flex flex-col group cursor-pointer"
      >
        {/* Dish Photo */}
        <div className="relative h-48 overflow-hidden bg-gray-100">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover object-[45%_50%] transition-[transform,object-position] duration-[3000ms] ease-out group-hover:scale-110 group-hover:object-[55%_50%]"
          />
          {item.previewVideoUrl && (
            <video
              ref={videoRef}
              src={item.previewVideoUrl}
              muted
              loop
              playsInline
              preload="none"
              onPlaying={() => setIsPreviewVideoPlaying(true)}
              onError={() => setIsPreviewVideoPlaying(false)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                isHovered && isPreviewVideoPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          )}
          <div aria-hidden="true" className="dish-card-warmth absolute inset-0 pointer-events-none" />

          <div className="absolute top-3 left-3 flex gap-2 z-10">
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
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-gray-900 shadow-md flex items-center gap-1 z-10">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {item.rating || 4.5}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start gap-2 mb-1">
              <h3 className="font-black text-gray-900 text-lg leading-snug line-clamp-1 group-hover:text-orange-600 transition-colors">
                {item.name}
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-orange-50 text-orange-600 border border-orange-100 flex-shrink-0">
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
            {item.inStock === false ? (
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-2xl bg-gray-200 text-sm font-black text-gray-500 cursor-not-allowed"
              >
                Out of Stock
              </button>
            ) : qty === 0 ? (
              <button
                onClick={handleAddToCart}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-sm rounded-2xl shadow-md shadow-orange-500/20 transition-all hover:scale-[1.02]"
              >
                Add to Cart 🛒
              </button>
            ) : (
              <div className="flex items-center justify-between bg-orange-50 border border-orange-200 rounded-2xl p-1.5">
                <button
                  onClick={handleMinus}
                  className="w-9 h-9 rounded-xl bg-white text-orange-600 shadow-sm flex items-center justify-center font-bold hover:bg-orange-100 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-black text-gray-900 text-base px-3">{qty}</span>
                <button
                  onClick={handlePlus}
                  className="w-9 h-9 rounded-xl bg-orange-500 text-white shadow-sm flex items-center justify-center font-bold hover:bg-orange-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <FoodDetailModal
        item={item}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
