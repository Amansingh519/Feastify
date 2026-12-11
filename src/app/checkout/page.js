"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage() {
  const { cart, placeOrder, toast } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [placedOrderId, setPlacedOrderId] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40;

  const submitOrder = (event) => {
    event.preventDefault();
    if (!cart.length) return;
    const order = placeOrder({ customerName, phone, address, paymentMethod });
    setPlacedOrderId(order.id);
  };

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
          <input required placeholder="Full name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-3 rounded-xl border" />
          <input required placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-xl border" />
          <textarea required placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-3 rounded-xl border min-h-28" />
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full px-4 py-3 rounded-xl border">
            <option>Cash on Delivery</option>
            <option>UPI</option>
            <option>Card</option>
          </select>
          <button disabled={!cart.length} className="w-full py-4 bg-orange-500 disabled:bg-gray-300 text-white font-black rounded-xl">
            {cart.length ? "Place Order" : "Cart is Empty"}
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
