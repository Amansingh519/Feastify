"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { mockMenu } from "@/data/mockMenu";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState(mockMenu);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState({ name: "Guest", role: "customer" });

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("feastify-cart") || "[]");
      const savedOrders = JSON.parse(localStorage.getItem("feastify-orders") || "[]");
      const savedUser = JSON.parse(localStorage.getItem("feastify-user") || "null");
      if (Array.isArray(savedCart)) setCart(savedCart);
      if (Array.isArray(savedOrders)) setOrders(savedOrders);
      if (savedUser) setUser(savedUser);
    } catch {
      localStorage.removeItem("feastify-cart");
      localStorage.removeItem("feastify-orders");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("feastify-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("feastify-orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("feastify-user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message) => setToast({ message });

  const addToCart = (item) => {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
    showToast(`${item.name} added to cart`);
  };

  const updateQuantity = (id, change) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + change } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const placeOrder = (details) => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const gst = Math.round(subtotal * 0.05);
    const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40;
    const order = {
      id: `FS-${Date.now()}`,
      ...details,
      items: cart,
      subtotal,
      gst,
      deliveryFee,
      grandTotal: subtotal + gst + deliveryFee,
      status: "Order Placed",
      createdAt: new Date().toISOString(),
    };
    setOrders((current) => [order, ...current]);
    setCart([]);
    setIsCartOpen(false);
    showToast("Order placed successfully");
    return order;
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        orders,
        menuItems,
        loadingMenu,
        toast,
        user,
        setUser,
        showToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
