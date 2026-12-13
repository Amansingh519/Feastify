"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, LogOut, LogIn, Home, Utensils, ClipboardList, Info, Sun, Moon } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const { cart, setIsCartOpen } = useCart();
  const { user, logout, loading } = useAuth();
  const [theme, setTheme] = useState("dark");
  const total = cart.reduce((s, i) => s + i.quantity, 0);
  const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "amansin522@gmail.com").toLowerCase();
  const hasAdminAccess = user?.role === "admin" || user?.email?.toLowerCase() === adminEmail;

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("feastify-theme");
    const initialTheme = savedTheme === "cream" ? "cream" : "dark";
    document.documentElement.dataset.theme = initialTheme;
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
    setTheme(initialTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "cream" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    window.localStorage.setItem("feastify-theme", nextTheme);
    setTheme(nextTheme);
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/menu", label: "Menu", icon: Utensils },
    { href: "/orders", label: "My Orders", icon: ClipboardList },
    { href: "/about", label: "About", icon: Info },
    ...(hasAdminAccess ? [{ href: "/admin", label: "Admin", icon: ClipboardList }] : []),
  ];

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md shadow-sm border-b ${
      theme === "dark"
        ? "bg-[#0B0E14]/90 border-white/10"
        : "bg-[#FFFBF5]/90 border-orange-100"
    }`}>
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        {/* Royal Crown + Fork Logo with Hover-Reveal (Enlarged & Clear) */}
        <Link
          href="/"
          className="group flex items-center cursor-pointer py-1"
          title="Feastify"
          aria-label="Feastify Home"
        >
          <svg className="w-16 h-14 shrink-0 drop-shadow-md" viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 50h60M14 50L20 22l12 14 8-18 8 18 12-14 6 28" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M40 16v12m3.5-12v10m-7-10v10m3.5-10v16" stroke="#FF6B00" strokeWidth="3" strokeLinecap="round"/>
            <circle cx="40" cy="39" r="3.5" fill="#E63946"/>
            <circle cx="22" cy="36" r="2.5" fill="#E63946"/>
            <circle cx="58" cy="36" r="2.5" fill="#E63946"/>
          </svg>

          <div className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-[220px] group-hover:opacity-100 group-hover:ml-3.5 transition-all duration-300 ease-out whitespace-nowrap">
            <div className="text-2xl font-bold text-gray-900 tracking-tight leading-none">Feastify</div>
            <div className="text-[9px] font-semibold tracking-[0.22em] text-orange-600 uppercase mt-0.5">Gourmet Food & Delivery</div>
          </div>
        </Link>

        {/* Stylish Pill Navigation */}
        <nav className={`hidden md:flex items-center gap-1 rounded-full p-1 shadow-inner ${
          theme === "dark"
            ? "bg-[#1C2333]/90 border border-white/10"
            : "bg-orange-50/90 border border-orange-100"
        }`}>
          {navLinks.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-4 py-1.5 text-sm transition-all rounded-full ${
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-sm font-semibold"
                    : theme === "dark"
                    ? "text-gray-300 hover:text-orange-400 hover:bg-white/10 font-medium"
                    : "text-gray-600 hover:text-orange-600 hover:bg-white/80 font-medium"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex gap-3 items-center">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to warm cream theme" : "Switch to dark gourmet theme"}
            title={theme === "dark" ? "Warm Cream theme" : "Dark Gourmet theme"}
            className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-colors ${
              theme === "dark"
                ? "border-white/10 bg-[#1C2333] text-amber-300 hover:bg-[#252E40]"
                : "border-orange-200 bg-white text-orange-700 hover:bg-orange-50"
            }`}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="hidden sm:inline">{theme === "dark" ? "Cream" : "Dark"}</span>
          </button>
          <button onClick={() => setIsCartOpen(true)} className={`relative p-2.5 rounded-full flex items-center justify-center transition-colors ${
            theme === "dark"
              ? "bg-orange-500/15 text-orange-400 hover:bg-orange-500/25"
              : "bg-orange-50 text-orange-600 hover:bg-orange-100"
          }`}>
            <ShoppingBag className="w-5 h-5"/>
            {total > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {total}
              </span>
            )}
          </button>

          {!loading && (
            user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-black text-gray-900">Hi, {user.name}</span>
                  <span
                    className={hasAdminAccess
                      ? "mt-1 self-end rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-700"
                      : `mt-1 self-end rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        theme === "dark" ? "bg-[#1C2333] text-gray-300" : "bg-gray-100 text-gray-600"
                      }`}
                  >
                    {hasAdminAccess ? "Admin" : "Customer"}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Logout"
                  className={`p-2.5 rounded-full transition-colors flex items-center justify-center ${
                    theme === "dark"
                      ? "bg-[#1C2333] hover:bg-red-500/15 hover:text-red-400 text-gray-300"
                      : "bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-600"
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center gap-2 transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
