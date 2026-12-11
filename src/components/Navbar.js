"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { cart, setIsCartOpen, user, setUser, showToast } = useCart();
  const [modal, setModal] = useState(false);
  const total = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-sm border-b border-orange-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
          Feastify
        </Link>
        <nav className="hidden md:flex gap-8 font-semibold text-gray-600">
          <Link href="/" className="hover:text-orange-600">Home</Link>
          <Link href="/menu" className="hover:text-orange-600">Menu</Link>
          <Link href="/orders" className="hover:text-orange-600">My Orders</Link>
          <Link href="/admin" className="hover:text-orange-600">Admin</Link>
        </nav>
        <div className="flex gap-4 items-center">
          <button onClick={() => setIsCartOpen(true)} className="relative p-2.5 rounded-full bg-orange-50 text-orange-600 hover:bg-orange-100 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5"/>
            {total > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {total}
              </span>
            )}
          </button>
          <button onClick={() => setModal(true)} className="px-3 py-1.5 rounded-full bg-gray-100 font-bold text-xs hover:bg-orange-50">
            {user.name} ({user.role})
          </button>
        </div>
      </div>
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-black text-lg mb-4">User Profile & Role</h3>
            <div className="flex gap-2 mb-4">
              <button 
                onClick={() => { setUser({...user, role:'customer'}); setModal(false); showToast('Switched to Customer'); }} 
                className={`flex-1 py-2 font-bold rounded-xl border ${user.role==='customer'?'bg-orange-500 text-white':'bg-gray-100 text-gray-700'}`}
              >
                Customer
              </button>
              <button 
                onClick={() => { setUser({...user, role:'admin'}); setModal(false); showToast('Switched to Admin'); }} 
                className={`flex-1 py-2 font-bold rounded-xl border ${user.role==='admin'?'bg-orange-500 text-white':'bg-gray-100 text-gray-700'}`}
              >
                Admin
              </button>
            </div>
            <button onClick={() => setModal(false)} className="w-full py-2 bg-gray-900 text-white font-bold rounded-xl">
              Done
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
