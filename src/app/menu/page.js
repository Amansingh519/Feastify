"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import MenuSection from "@/components/MenuSection";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";

export default function MenuPage() {
  const { toast } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      <div className="flex-1">
        <MenuSection />
      </div>
      <footer className="bg-gray-900 text-white py-8 text-center text-xs text-gray-400 mt-auto">
        &copy; {new Date().getFullYear()} Feastify Gourmet Express. All rights reserved.
      </footer>
      <CartDrawer />
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3">
          <span>✨</span>
          <p className="text-sm font-bold">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
