"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";

const statuses = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];

export default function AdminPage() {
  const { orders, updateOrderStatus, toast } = useCart();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-black mb-8">Admin Dashboard</h1>
        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border">No orders yet.</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-black">{order.id}</p>
                  <p className="text-sm text-gray-500">{order.customerName} · ₹{order.grandTotal}</p>
                </div>
                <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className="px-4 py-2 border rounded-xl">
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
      <CartDrawer />
      {toast && <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-6 py-3 rounded-2xl">{toast.message}</div>}
    </div>
  );
}
