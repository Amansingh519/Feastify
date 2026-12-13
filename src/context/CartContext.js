"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { mockMenu } from "@/data/mockMenu";
import { validateAndCalculatePromo } from "@/lib/promos";
import { useAuth } from "@/context/AuthContext";
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState("");
  const [menuItems, setMenuItems] = useState(mockMenu);
  const [loadingMenu, setLoadingMenu] = useState(Boolean(db));
  const [toast, setToast] = useState(null);
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoMessageType, setPromoMessageType] = useState("neutral");

  const { user } = useAuth();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40;
  const promoCalculation = appliedPromo
    ? validateAndCalculatePromo(appliedPromo, subtotal, deliveryFee)
    : null;
  const promoIsValid = promoCalculation?.valid ?? false;
  const discount = promoIsValid ? promoCalculation.discount : 0;
  const grandTotal = subtotal + gst + deliveryFee - discount;

  useEffect(() => {
    if (!appliedPromo) return;
    if (subtotal <= 0) {
      setAppliedPromo(null);
      setPromoMessage("Add items to your cart to use a promo code.");
      setPromoMessageType("error");
      return;
    }
    const currentPromo = validateAndCalculatePromo(appliedPromo, subtotal, deliveryFee);
    if (!currentPromo.valid) {
      setAppliedPromo(null);
      setPromoMessage(currentPromo.message);
      setPromoMessageType("error");
      return;
    }

    setPromoMessage(currentPromo.message);
    setPromoMessageType("success");
  }, [appliedPromo, subtotal, deliveryFee]);

  // User-scoped cart loading & cleaning legacy global cart storage
  useEffect(() => {
    localStorage.removeItem("feastify-cart");

    if (user?.uid) {
      try {
        const userCartKey = `feastify_cart_${user.uid}`;
        const savedCart = JSON.parse(localStorage.getItem(userCartKey) || "[]");
        if (Array.isArray(savedCart)) {
          setCart(savedCart);
        } else {
          setCart([]);
        }
      } catch {
        setCart([]);
      }
    } else {
      // Logged out / unauthenticated: cart is strictly empty
      setCart([]);
    }
  }, [user?.uid]);

  // Save cart to user-specific localStorage key whenever cart changes
  useEffect(() => {
    if (user?.uid) {
      const userCartKey = `feastify_cart_${user.uid}`;
      localStorage.setItem(userCartKey, JSON.stringify(cart));
    }
  }, [cart, user?.uid]);

  useEffect(() => {
    localStorage.setItem("feastify-orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (!db) {
      setLoadingMenu(false);
      return undefined;
    }

    return onSnapshot(
      collection(db, "menu"),
      (snapshot) => {
        const firestoreItems = snapshot.docs.map((menuDoc) => ({
          ...menuDoc.data(),
          id: menuDoc.id,
        }));
        setMenuItems(firestoreItems.length ? firestoreItems : mockMenu);
        setLoadingMenu(false);
      },
      (error) => {
        console.error("Error loading menu from Firestore:", error);
        setMenuItems(mockMenu);
        setLoadingMenu(false);
      }
    );
  }, []);

  useEffect(() => {
    if (!db || !user?.uid || user.uid.startsWith("demo-")) {
      return undefined;
    }

    const ordersQuery = query(
      collection(db, "orders"),
      where("customerUid", "==", user.uid)
    );
    return onSnapshot(
      ordersQuery,
      (snapshot) => {
        const firestoreOrders = snapshot.docs
          .map((orderDoc) => ({ ...orderDoc.data(), id: orderDoc.id }))
          .sort((a, b) => getOrderTime(b.createdAt) - getOrderTime(a.createdAt));
        setOrders(firestoreOrders);
        setOrdersError("");
      },
      (error) => {
        console.error("Error loading customer orders from Firestore:", error);
        setOrdersError("Your live order updates are temporarily unavailable.");
      }
    );
  }, [user?.uid]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message) => setToast({ message });

  const applyPromo = (code) => {
    const result = validateAndCalculatePromo(code, subtotal, deliveryFee);
    if (result.valid) {
      setAppliedPromo(String(code).trim().toUpperCase());
      setPromoMessage(result.message);
      setPromoMessageType("success");
    } else {
      setAppliedPromo(null);
      setPromoMessage(result.message);
      setPromoMessageType("error");
    }
    return result;
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoMessage("Promo code removed.");
    setPromoMessageType("neutral");
  };

  const addToCart = (item) => {
    if (!user) {
      showToast("Please sign in to add items to cart");
      setTimeout(() => router.push("/login"), 1000);
      return;
    }
    if (item.inStock === false) {
      showToast(`${item.name} is out of stock`);
      return;
    }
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
    if (!user) return;
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + change } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    if (!user) return;
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const placeOrder = async (details) => {
    if (!user) {
      showToast("Please sign in to place an order");
      router.push("/login");
      throw new Error("User not signed in");
    }
    const orderPromoCode = details.promoCode
      ? String(details.promoCode).trim().toUpperCase()
      : null;
    const orderPromo = orderPromoCode
      ? validateAndCalculatePromo(orderPromoCode, subtotal, deliveryFee)
      : null;
    const validPromoCode = orderPromo?.valid ? orderPromoCode : null;
    const discountAmount = orderPromo?.valid ? orderPromo.discount : 0;
    const orderGrandTotal = subtotal + gst + deliveryFee - discountAmount;

    const orderId = `FS-${Date.now()}`;
    const orderRef = db && user?.uid && !user.uid.startsWith("demo-")
      ? doc(collection(db, "orders"), orderId)
      : null;

    const order = {
      id: orderId,
      customerUid: user?.uid || "",
      customerName: user?.name || details.customerName || user?.email?.split("@")[0] || "Valued Customer",
      customerEmail: user?.email || "guest@feastify.com",
      phone: details.phone || "",
      address: details.address || "",
      paymentMethod: details.paymentMethod || "UPI",
      paymentStatus: details.paymentStatus || "Paid",
      transactionId: details.transactionId || `TXN_${Math.floor(10000000 + Math.random() * 90000000)}`,
      items: cart.map(item => ({
        id: item.id || "",
        name: item.name || "",
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        image: item.image || "",
        category: item.category || "",
      })),
      subtotal,
      gst,
      deliveryFee,
      promoCode: validPromoCode,
      discountAmount,
      grandTotal: orderGrandTotal,
      status: "Order Placed",
      createdAt: new Date().toISOString(),
    };

    try {
      if (orderRef) {
        await setDoc(orderRef, order);
      }
    } catch (err) {
      console.error("Firestore order write error:", err);
    }

    setOrders((current) => [order, ...current]);
    setCart([]);
    setAppliedPromo(null);
    setPromoMessage("");
    setPromoMessageType("neutral");
    if (user?.uid) {
      localStorage.removeItem(`feastify_cart_${user.uid}`);
    }
    setIsCartOpen(false);
    showToast("Order placed successfully");
    return order;
  };

  const updateOrderStatus = async (orderId, status) => {
    if (db) {
      await updateDoc(doc(db, "orders", orderId), { status });
    }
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
        ordersError,
        menuItems,
        loadingMenu,
        subtotal,
        gst,
        deliveryFee,
        discount,
        grandTotal,
        appliedPromo,
        promoMessage,
        promoMessageType,
        applyPromo,
        removePromo,
        toast,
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

function getOrderTime(value) {
  if (value?.toDate) return value.toDate().getTime();
  const timestamp = new Date(value || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
