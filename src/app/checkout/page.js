"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { LogIn, ArrowRight } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, placeOrder, toast } = useCart();
  const { user, loading: authLoading } = useAuth();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [orderError, setOrderError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && user.name && user.name !== "Guest") {
      setCustomerName(user.name);
    }
  }, [user]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40;

  const submitOrder = async (event) => {
    event.preventDefault();
    if (!cart.length) return;
    setSubmitting(true);
    setOrderError("");
    try {
      const order = await placeOrder({
        customerName: customerName || user?.name || "Customer",
        phone,
        address,
        paymentMethod,
      });
      setPlacedOrderId(order.id);
    } catch (error) {
      console.error("Unable to place order:", error);
      setOrderError("We couldn't place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Navbar />
        <main className="max-w-md mx-auto px-4 py-20 flex-1 w-full text-center flex items-center justify-center">
          <div className="bg-white rounded-3xl p-10 shadow-sm border border-orange-100 w-full space-y-6">
            <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
              🔒
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900">Sign In Required</h1>
              <p className="text-gray-500 text-sm mt-2">Please sign in to your Feastify account before placing your order.</p>
            </div>
            <Link
              href="/login"
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black rounded-2xl shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-5 h-5" />
              <span>Sign In to Checkout</span>
            </Link>
          </div>
        </main>
        <CartDrawer />
      </div>
    );
  }

  if (placedOrderId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-3xl p-10 shadow-sm border border-orange-100">
            <p className="text-5xl mb-4">🎉</p>
            <h1 className="text-3xl font-black text-gray-900">Order Confirmed!</h1>
            <p className="text-gray-500 mt-2">Order ID: {placedOrderId}</p>
            <Link href="/orders" className="inline-block mt-6 px-6 py-3 bg-orange-500 text-white font-bold rounded-xl">
              Track Your Order
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8">
        <form onSubmit={submitOrder} className="bg-white p-6 rounded-3xl border border-orange-100 space-y-4">
          <h1 className="text-2xl font-black">Checkout</h1>
          {orderError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{orderError}</p>}
          <input required placeholder="Full name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-3 rounded-xl border" />
          <input required placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-xl border" />
          <textarea required placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-3 rounded-xl border min-h-28" />
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-4 py-3 rounded-xl border">
            <option>Cash on Delivery</option>
            <option>UPI</option>
            <option>Card</option>
          </select>
          <button disabled={!cart.length || submitting} className="w-full py-4 bg-orange-500 disabled:bg-gray-300 text-white font-black rounded-xl">
            {submitting ? "Placing Order..." : cart.length ? "Place Order" : "Cart is Empty"}
          </button>
        </form>
        <aside className="bg-white p-6 rounded-3xl border border-orange-100 h-fit">
          <h2 className="text-xl font-black mb-4">Order Summary</h2>
          {cart.map((item) => (
            <div key={item.id} className="flex justify-between py-2 text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-bold">₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="mt-4 pt-4 border-t space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="flex justify-between"><span>GST</span><span>₹{gst}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{deliveryFee}</span></div>
            <div className="flex justify-between text-lg font-black pt-2"><span>Total</span><span>₹{subtotal + gst + deliveryFee}</span></div>
          </div>
        </aside>
      </main>
      <CartDrawer />
      {toast && <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-6 py-3 rounded-2xl">{toast.message}</div>}
    </div>
  );
}
