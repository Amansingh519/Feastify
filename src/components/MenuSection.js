"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useCart } from "@/context/CartContext";
import FoodCard from "./FoodCard";

const categories = ["All", "Pizza", "Burgers", "Indian Thali", "Biryani", "Beverages", "Desserts"];

export default function MenuSection() {
  const { menuItems, loadingMenu } = useCart();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = vegOnly ? item.isVeg : true;
    return matchesCategory && matchesSearch && matchesVeg;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <span className="text-orange-600 font-black text-xs uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
            Gourmet Catalog
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mt-2">
            Explore Our Delicious Menu
          </h2>
        </div>

        {/* Search Bar & Veg Toggle */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search dishes, pizzas, biryani..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-gray-200 focus:outline-none focus:border-orange-500 text-sm font-medium shadow-sm transition-colors"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-3 rounded-2xl border border-gray-200 shadow-sm hover:border-orange-300 transition-colors">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 accent-orange-500"
            />
            <span className="text-xs font-bold text-gray-700">🟢 Veg Only</span>
          </label>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-2xl font-bold text-sm whitespace-nowrap transition-all shadow-sm ${
              selectedCategory === cat
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md shadow-orange-500/20"
                : "bg-white text-gray-600 hover:bg-orange-50 border border-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loadingMenu ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-gray-100 rounded-3xl h-80 animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-orange-100 shadow-sm">
          <p className="text-4xl mb-3">🍽️</p>
          <h3 className="text-xl font-black text-gray-800">No dishes found</h3>
          <p className="text-gray-500 text-sm mt-1">Try adjusting your search or category filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
