"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import MenuSection from "@/components/MenuSection";
import CartDrawer from "@/components/CartDrawer";
import { customerReviews } from "@/data/mockMenu";
import { useCart } from "@/context/CartContext";

const heroSlides = [
  { id: 1, image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1400&auto=format&fit=crop" },
  { id: 2, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1400&auto=format&fit=crop" },
  { id: 3, image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=1400&auto=format&fit=crop" },
  { id: 4, image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=1400&auto=format&fit=crop" },
  { id: 5, image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1400&auto=format&fit=crop" },
  { id: 6, image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281295?q=80&w=1400&auto=format&fit=crop" },
  { id: 7, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=1400&auto=format&fit=crop" },
];

const KITCHEN_SCENE_DURATION_MS = 3500;

const kitchenScenes = [
  {
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?q=85&w=1600&auto=format&fit=crop",
    caption: "01 / 08 • Wood-Fired Tandoori Paneer Pizza",
    title: "Wood-Fired Tandoori Paneer Pizza",
  },
  {
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=85&w=1600&auto=format&fit=crop",
    caption: "02 / 08 • Royal Hyderabadi Dum Biryani",
    title: "Royal Hyderabadi Dum Biryani",
  },
  {
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=85&w=1600&auto=format&fit=crop",
    caption: "03 / 08 • Flame-Grilled Gourmet Burger",
    title: "Flame-Grilled Gourmet Burger",
  },
  {
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=85&w=1600&auto=format&fit=crop",
    caption: "04 / 08 • Deluxe Punjabi Shahi Thali",
    title: "Deluxe Punjabi Shahi Thali",
  },
  {
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=85&w=1600&auto=format&fit=crop",
    caption: "05 / 08 • Creamy Butter Chicken & Garlic Naan",
    title: "Creamy Butter Chicken & Garlic Naan",
  },
  {
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=85&w=1600&auto=format&fit=crop",
    caption: "06 / 08 • Peri-Peri Chicken Sizzler",
    title: "Peri-Peri Chicken Sizzler",
  },
  {
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=85&w=1600&auto=format&fit=crop",
    caption: "07 / 08 • Sizzling Chocolate Walnut Brownie",
    title: "Sizzling Chocolate Walnut Brownie",
  },
  {
    image: "https://images.unsplash.com/photo-1558857563-b371033873b8?q=85&w=1600&auto=format&fit=crop",
    caption: "08 / 08 • Chilled Mango & Virgin Mint Coolers",
    title: "Chilled Mango & Virgin Mint Coolers",
  },
];

export default function Home() {
  const { toast } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isKitchenVideoPlaying, setIsKitchenVideoPlaying] = useState(true);
  const [showKitchenReel, setShowKitchenReel] = useState(false);
  const [currentKitchenScene, setCurrentKitchenScene] = useState(0);
  const [reelProgress, setReelProgress] = useState(0);
  const kitchenVideoRef = useRef(null);
  const reelProgressRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const video = kitchenVideoRef.current;
    if (!video) return undefined;

    video.play().catch(() => {});
    const fallbackTimer = setTimeout(() => {
      if (video.readyState < 2) setShowKitchenReel(true);
    }, 1500);

    return () => clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    if (!showKitchenReel || !isKitchenVideoPlaying) return undefined;

    const reelTimer = setInterval(() => {
      reelProgressRef.current += 100 / (KITCHEN_SCENE_DURATION_MS / 50);
      if (reelProgressRef.current >= 100) {
        reelProgressRef.current = 0;
        setCurrentKitchenScene((scene) => (scene + 1) % kitchenScenes.length);
      }
      setReelProgress(reelProgressRef.current);
    }, 50);

    return () => clearInterval(reelTimer);
  }, [showKitchenReel, isKitchenVideoPlaying]);

  const toggleKitchenPlayback = () => {
    const video = kitchenVideoRef.current;
    const shouldPlay = !isKitchenVideoPlaying;
    setIsKitchenVideoPlaying(shouldPlay);

    if (video) {
      if (shouldPlay) {
        video.play().catch(() => setShowKitchenReel(true));
      } else {
        video.pause();
      }
    }
  };

  const selectKitchenScene = (index) => {
    setCurrentKitchenScene(index);
    reelProgressRef.current = 0;
    setReelProgress(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative">
      <Navbar />

      {/* Hero Header with 7 HD Food Slides & Padded Container Polish */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-6 w-full">
        <section className="relative text-white py-28 px-4 text-center overflow-hidden bg-gray-900 rounded-3xl border border-orange-200/40 shadow-xl shadow-orange-950/10">
          {/* Background Slides */}
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                idx === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
              }`}
            >
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/65 via-black/40 to-black/50" />
              <img
                src={slide.image}
                alt="Gourmet food slide"
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}

          {/* Foreground Static Content */}
          <div className="relative z-20 max-w-4xl mx-auto space-y-4">
            <span className="bg-orange-600/90 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider backdrop-blur-md shadow-md inline-block">
              ⚡ 30 Min Lightning Delivery
            </span>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight drop-shadow-md">
              Hot & Fresh Gourmet Food
            </h1>
            <p className="text-gray-200 text-base sm:text-lg font-medium max-w-2xl mx-auto drop-shadow-sm">
              Order from top local restaurants with zero hassle and lightning fast delivery.
            </p>
            <div className="pt-4 flex justify-center gap-4">
              <Link href="/menu" className="px-8 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-2xl shadow-xl transition-all hover:scale-105">
                Explore Menu 🍔
              </Link>
            </div>

            {/* Slide Indicator Dots */}
            <div className="pt-6 flex justify-center items-center gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === currentSlide ? "w-8 bg-white" : "w-2 bg-white/50 hover:bg-white"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
      {/* Featured Food Showcase Video Section ("Inside the Feastify Kitchen") */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 my-8 w-full">
        <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-orange-950 text-white rounded-3xl overflow-hidden border border-orange-500/20 shadow-xl grid md:grid-cols-[45%_55%] items-center">
          <div className="p-8 sm:p-12 space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 font-black text-xs uppercase tracking-widest">
              CRAFTED FRESH TO ORDER
            </span>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              Watch Our Chefs Fire Up Your Feast
            </h2>
            <p className="text-gray-300 text-sm leading-relaxed">
              Every dish at Feastify is prepared from scratch using farm-fresh ingredients, wood-fired ovens, and master culinary techniques—dispatched with 30-minute express delivery.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2 text-xs font-bold text-gray-200">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                🌶️ 100% Fresh Spices
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                🔥 Live Flame Grilled
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-center">
                🛡️ Hygienic Packaging
              </div>
            </div>
          </div>
          <div className="relative aspect-video bg-black overflow-hidden group">
            <video
              ref={kitchenVideoRef}
              src="/videos/kitchen.mp4"
              autoPlay
              loop
              muted={true}
              playsInline
              preload="metadata"
              className={`absolute inset-0 h-full w-full object-cover ${showKitchenReel ? "invisible" : ""}`}
              onError={() => setShowKitchenReel(true)}
              onLoadedData={() => {
                if (kitchenVideoRef.current?.readyState >= 2) {
                  setShowKitchenReel(false);
                }
              }}
            />
            <div
              className={`kitchen-reel absolute inset-0 overflow-hidden ${showKitchenReel ? "is-visible" : "is-hidden"}`}
              aria-hidden="true"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-950 via-gray-900 to-amber-950" />
              {kitchenScenes.map((scene, index) => (
                <div
                  key={scene.title}
                  className={`kitchen-reel-scene absolute inset-0 ${
                    index === currentKitchenScene ? "is-active" : ""
                  }`}
                >
                  <img
                    src={scene.image}
                    alt=""
                    className="h-full w-full object-cover"
                    style={{ animationPlayState: isKitchenVideoPlaying ? "running" : "paused" }}
                  />
                </div>
              ))}
              <div className="kitchen-reel-vignette absolute inset-0" />
              <div
                className="kitchen-steam kitchen-steam-one"
                style={{ animationPlayState: isKitchenVideoPlaying ? "running" : "paused" }}
              />
              <div
                className="kitchen-steam kitchen-steam-two"
                style={{ animationPlayState: isKitchenVideoPlaying ? "running" : "paused" }}
              />
              <div
                className="kitchen-embers"
                style={{ animationPlayState: isKitchenVideoPlaying ? "running" : "paused" }}
              />
            </div>
            <span className="absolute top-4 left-4 z-20 rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white backdrop-blur-md">
              <span className="mr-1.5 text-red-400">●</span>LIVE KITCHEN
            </span>
            {showKitchenReel && (
              <div className="absolute bottom-4 left-4 right-4 z-20">
                <div className="mb-2 inline-flex max-w-full items-center rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-white backdrop-blur-md">
                  {kitchenScenes[currentKitchenScene].caption}
                </div>
                <div className="flex items-center gap-1" role="group" aria-label="Choose a kitchen scene">
                  {kitchenScenes.map((scene, index) => (
                    <button
                      key={scene.title}
                      type="button"
                      onClick={() => selectKitchenScene(index)}
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/35"
                      aria-label={`Show scene ${index + 1}: ${scene.title}`}
                      aria-current={index === currentKitchenScene ? "step" : undefined}
                    >
                      <span
                        className={`block h-full rounded-full ${
                          index === currentKitchenScene ? "bg-orange-400" : "bg-transparent"
                        }`}
                        style={{
                          width: index === currentKitchenScene ? `${reelProgress}%` : "0%",
                          transition: "width 50ms linear",
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Floating Video Controls */}
            <div className={`absolute ${showKitchenReel ? "bottom-16" : "bottom-4"} right-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10`}>
              <button
                type="button"
                onClick={toggleKitchenPlayback}
                aria-label={isKitchenVideoPlaying ? "Pause kitchen video" : "Play kitchen video"}
                className="text-xs font-bold text-white hover:text-orange-400 transition-colors cursor-pointer"
              >
                {isKitchenVideoPlaying ? "⏸ Pause" : "▶ Play"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <MenuSection />

      {/* Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-black text-center mb-8">Loved by Foodies</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {customerReviews.map((rev) => (
            <div key={rev.id} className="bg-white p-6 rounded-3xl shadow-sm border border-orange-100 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 mb-2">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />)}
                </div>
                <p className="text-gray-600 text-sm italic">"{rev.comment}"</p>
              </div>
              <div className="flex items-center gap-3 mt-6">
                <img src={rev.avatar} alt={rev.name} className="w-10 h-10 rounded-full object-cover" />
                <span className="font-bold text-gray-900 text-sm">{rev.name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 text-center text-xs text-gray-400 mt-auto">
        &copy; {new Date().getFullYear()} Feastify Gourmet Express. All rights reserved.
      </footer>

      <CartDrawer />

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-orange-500/30">
          <span>✨</span>
          <p className="text-sm font-bold">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
