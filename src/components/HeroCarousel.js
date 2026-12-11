"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroBanners } from "@/data/mockMenu";

export default function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroBanners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? heroBanners.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % heroBanners.length);
  };

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
      <div 
        className="relative rounded-3xl overflow-hidden shadow-2xl bg-gray-900 h-[420px] sm:h-[480px] flex items-center group"
      >
        {/* Carousel Background Image */}
        {heroBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent z-10" />
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover object-center transform transition-transform duration-1000"
            />
          </div>
        ))}

        {/* Carousel Content */}
        <div className="relative z-20 max-w-2xl px-8 sm:px-16 text-white space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-black tracking-wider uppercase shadow-md animate-pulse">
            {heroBanners[currentIndex].badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black leading-tight tracking-tight">
            {heroBanners[currentIndex].title}
          </h1>
          <p className="text-base sm:text-lg text-gray-200 font-medium">
            {heroBanners[currentIndex].subtitle}
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              href={heroBanners[currentIndex].buttonLink}
              className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black rounded-2xl shadow-lg shadow-orange-500/30 transition-all hover:scale-105"
            >
              {heroBanners[currentIndex].buttonText}
            </Link>
            <Link
              href="/menu"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-bold rounded-2xl border border-white/20 transition-all"
            >
              Explore Menu
            </Link>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 z-20 p-3 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white transition-all opacity-0 group-hover:opacity-100"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 z-20 p-3 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white transition-all opacity-0 group-hover:opacity-100"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Indicator Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {heroBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2.5 rounded-full transition-all ${
                index === currentIndex ? "w-8 bg-orange-500" : "w-2.5 bg-white/50 hover:bg-white"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
