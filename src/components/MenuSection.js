"use client";

import React, { useState } from "react";
import { Search, Filter, ChevronDown } from "lucide-react";
import { useCart } from "@/context/CartContext";
import FoodCard from "./FoodCard";

const categories = ["All", "Pizza", "Burgers", "Indian Thali", "Biryani", "Beverages", "Desserts"];

export default function MenuSection() {
  const { menuItems, loadingMenu } = useCart();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOption, setFilterOption] = useState("All"); // "All" | "Veg" | "Non-Veg" | "Drinks"
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredItems = menuItems.filter((item) => {
    const categoryLower = item.category?.toLowerCase() || "";
    const isDrink = categoryLower === "beverages" || categoryLower === "drinks";

    let matchesFilter = true;
    if (filterOption === "Veg") {
      matchesFilter = item.isVeg === true && !isDrink;
    } else if (filterOption === "Non-Veg") {
      matchesFilter = item.isVeg === false && !isDrink;
    } else if (filterOption === "Drinks") {
      matchesFilter = isDrink;
    } else if (filterOption === "All") {
      matchesFilter = true;
    }

    const matchesCategory =
      filterOption === "Drinks"
        ? isDrink
        : selectedCategory === "All" || item.category === selectedCategory;

    const searchText = searchQuery.trim().toLocaleLowerCase();
    const searchableText = [
      item.name,
      item.category,
      item.description,
      item.fullDescription,
      ...(Array.isArray(item.ingredients) ? item.ingredients : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase();
    const matchesSearch = searchableText.includes(searchText);

    return matchesCategory && matchesSearch && matchesFilter;
  });

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    if (cat === "Beverages") {
      setFilterOption("Drinks");
    } else if (filterOption === "Drinks") {
      setFilterOption("All");
    }
  };

  const handleFilterSelect = (opt) => {
    setFilterOption(opt);
    if (opt === "Drinks") {
      setSelectedCategory("Beverages");
    } else if (selectedCategory === "Beverages" && opt !== "Drinks") {
      setSelectedCategory("All");
    }
  };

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

        {/* Search Bar & Filter Dropdown */}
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

          {/* Filter Dropdown / Pill Selector */}
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2.5 bg-white px-4 py-3 rounded-2xl border border-gray-200 shadow-sm hover:border-orange-300 transition-colors cursor-pointer text-sm font-bold text-gray-700"
            >
              <Filter className="w-4 h-4 text-orange-600" />
              <span>
                Filter:{" "}
                {filterOption === "All"
                  ? "All"
                  : filterOption === "Veg"
                  ? "🟢 Veg"
                  : filterOption === "Non-Veg"
                  ? "🔴 Non-Veg"
                  : "🥤 Drinks"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  isFilterOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isFilterOpen && (
              <>
                {/* Backdrop to close on click outside */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsFilterOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={() => {
                      handleFilterSelect("All");
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center justify-between hover:bg-orange-50 transition-colors ${
                      filterOption === "All"
                        ? "text-orange-600 bg-orange-50/50 font-bold"
                        : "text-gray-700"
                    }`}
                  >
                    <span>All Items</span>
                    {filterOption === "All" && (
                      <span className="w-2 h-2 rounded-full bg-orange-600" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      handleFilterSelect("Veg");
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center justify-between hover:bg-orange-50 transition-colors ${
                      filterOption === "Veg"
                        ? "text-orange-600 bg-orange-50/50 font-bold"
                        : "text-gray-700"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🟢</span> Veg
                    </span>
                    {filterOption === "Veg" && (
                      <span className="w-2 h-2 rounded-full bg-orange-600" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      handleFilterSelect("Non-Veg");
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center justify-between hover:bg-orange-50 transition-colors ${
                      filterOption === "Non-Veg"
                        ? "text-orange-600 bg-orange-50/50 font-bold"
                        : "text-gray-700"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🔴</span> Non-Veg
                    </span>
                    {filterOption === "Non-Veg" && (
                      <span className="w-2 h-2 rounded-full bg-orange-600" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      handleFilterSelect("Drinks");
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-semibold flex items-center justify-between hover:bg-orange-50 transition-colors ${
                      filterOption === "Drinks"
                        ? "text-orange-600 bg-orange-50/50 font-bold"
                        : "text-gray-700"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>🥤</span> Drinks
                    </span>
                    {filterOption === "Drinks" && (
                      <span className="w-2 h-2 rounded-full bg-orange-600" />
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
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
