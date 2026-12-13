"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Clock, Utensils, MapPin, Sparkles, Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";

export default function AboutPage() {
  const { toast } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-16">
        {/* Brand Story Hero */}
        <section className="bg-gradient-to-br from-gray-900 via-gray-900 to-orange-950 text-white rounded-3xl p-8 sm:p-16 border border-orange-500/20 shadow-xl relative overflow-hidden flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent pointer-events-none" />

          {/* Crown & Fork Emblem */}
          <div className="w-20 h-20 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mb-6 shadow-lg">
            <svg className="w-12 h-11 drop-shadow-md" viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 50h60M14 50L20 22l12 14 8-18 8 18 12-14 6 28" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M40 16v12m3.5-12v10m-7-10v10m3.5-10v16" stroke="#FF6B00" strokeWidth="3" strokeLinecap="round"/>
              <circle cx="40" cy="39" r="3.5" fill="#E63946"/>
              <circle cx="22" cy="36" r="2.5" fill="#E63946"/>
              <circle cx="58" cy="36" r="2.5" fill="#E63946"/>
            </svg>
          </div>

          <span className="px-4 py-1.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 font-black text-xs uppercase tracking-widest mb-4">
            Our Culinary Journey
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl leading-tight">
            Redefining Gourmet Food Delivery, One Feast at a Time
          </h1>
          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mt-4 leading-relaxed">
            Founded with a passion for exceptional flavors and lightning-fast convenience, Feastify connects food lovers with top master chefs and cloud kitchens, delivering piping-hot gourmet meals straight to your doorstep in 30 minutes or less.
          </p>

          <div className="pt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/menu"
              className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black rounded-2xl shadow-xl shadow-orange-500/30 transition-all hover:scale-105 flex items-center gap-2"
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
        {/* 4 Feature Highlight Cards */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">Why Foodies Love Feastify</h2>
            <p className="text-gray-500 text-sm">Crafted for uncompromising quality and speed.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-black text-gray-900 text-lg">30-Min Lightning Delivery</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Our optimized dispatch network ensures your meals arrive hot, fresh, and on time, every single time.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="font-black text-gray-900 text-lg">Fresh Cloud Kitchens</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Partnered with premier culinary kitchens maintaining the highest hygiene and organic ingredient standards.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-black text-gray-900 text-lg">Live Real-Time Tracking</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Track your order status step-by-step from kitchen preparation to your doorstep delivery.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-orange-100 shadow-sm space-y-3 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-black text-gray-900 text-lg">Instant Secure Checkout</h3>
              <p className="text-gray-500 text-xs leading-relaxed">
                Seamless Razorpay-style payments supporting UPI, Cards, Netbanking, and Cash on Delivery.
              </p>
            </div>
          </div>
        </section>
        {/* Key Stats Banner */}
        <section className="bg-white border border-orange-100 rounded-3xl p-8 sm:p-12 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="space-y-1">
            <p className="text-4xl sm:text-5xl font-black text-orange-600">50+</p>
            <p className="text-sm font-bold text-gray-700">Gourmet Dishes & Beverages</p>
          </div>
          <div className="space-y-1 border-y sm:border-y-0 sm:border-x border-gray-100 py-6 sm:py-0">
            <p className="text-4xl sm:text-5xl font-black text-orange-600 flex items-center justify-center gap-1">
              <span>4.8</span> <Star className="w-6 h-6 text-amber-500 fill-amber-500 inline" />
            </p>
            <p className="text-sm font-bold text-gray-700">Average Customer Rating</p>
          </div>
          <div className="space-y-1">
            <p className="text-4xl sm:text-5xl font-black text-orange-600">30 Min</p>
            <p className="text-sm font-bold text-gray-700">Lightning Fast Delivery</p>
          </div>
        </section>
      </main>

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