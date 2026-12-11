"use client";

import React from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import Navbar from "@/components/Navbar";
import MenuSection from "@/components/MenuSection";
import CartDrawer from "@/components/CartDrawer";
import { customerReviews } from "@/data/mockMenu";
import { useCart } from "@/context/CartContext";

export default function Home() {
  const { toast } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative">
      <Navbar />

      {/* Hero Header */}
      <section className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
            ⚡ 30 Min Lightning Delivery
          </span>
          <h1 className="text-4xl sm:text-6xl font-black">Hot & Fresh Gourmet Food</h1>
          <p className="text-orange-100 text-base sm:text-lg">
            Order from top local restaurants with zero hassle and lightning fast delivery.
          </p>
          <div className="pt-4 flex justify-center gap-4">
            <Link href="/menu" className="px-8 py-3.5 bg-white text-orange-600 font-black rounded-2xl shadow-xl hover:bg-orange-50 transition-all">
              Explore Menu 🍔
            </Link>
          </div>
        </div>
      </section>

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
