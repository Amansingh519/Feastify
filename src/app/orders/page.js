"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ChefHat, Bike, PackageCheck, Trash2, XCircle } from "lucide-react";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/context/CartContext";
import { db } from "@/lib/firebase";

const steps = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];

export default function OrdersPage() {
  const { orders, ordersError, toast, showToast } = useCart();
  const [busyId, setBusyId] = useState("");

  const getStepIndex = (status) => {
    switch (status) {
      case "Order Placed": return 0;
      case "Preparing": return 1;
      case "Out for Delivery": return 2;
      case "Delivered": return 3;
      default: return 0;
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!db) return;
    setBusyId(orderId);
    try {
      await updateDoc(doc(db, "orders", orderId), { status: "Cancelled" });
      showToast("Order cancelled successfully");
    } catch (err) {
      console.error("Error cancelling order:", err);
      showToast("Could not cancel order");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!db || !window.confirm("Are you sure you want to delete this order?")) return;
    setBusyId(orderId);
    try {
      await deleteDoc(doc(db, "orders", orderId));
      showToast("Order removed");
    } catch (err) {
      console.error("Error deleting order:", err);
      showToast("Could not remove order");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-12 flex-1 w-full">
        <h1 className="text-3xl font-black text-gray-900 mb-8">My Orders & Live Tracking 🛵</h1>

        {ordersError && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {ordersError}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-orange-100">
            <p className="text-4xl mb-3">📦</p>
            <h3 className="text-xl font-black text-gray-800">No active orders found</h3>
            <p className="text-gray-500 text-sm mt-1 mb-6">Place your first order from our delicious menu!</p>
            <Link href="/menu" className="px-6 py-3 bg-orange-500 text-white font-bold rounded-xl shadow-md">
              Explore Menu 🍔
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => {
              const currentStep = getStepIndex(order.status);
              const isCancelled = order.status === "Cancelled";
              return (
                <div key={order.id} className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-orange-100 space-y-6">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-orange-600 uppercase bg-orange-50 px-3 py-1 rounded-full">
                          Order ID: {order.id.slice(0, 10)}
                        </span>
                        {isCancelled ? (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800">
                            Cancelled
                          </span>
                        ) : (
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            (order.paymentStatus || "Paid") === "Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {order.paymentStatus || "Paid"} {order.transactionId ? `(${order.transactionId})` : ""}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-black text-gray-900 mt-2">{order.customerName} ({order.phone || "No phone"})</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{order.address || order.deliveryAddress}</p>
                    </div>
                    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1">
                      <span className="text-2xl font-black text-orange-600">₹{order.grandTotal || order.totalAmount}</span>
                      {Number(order.discountAmount) > 0 && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-black text-emerald-700">
                          {order.promoCode || "Promo"} · Saved ₹{order.discountAmount}
                        </span>
                      )}
                      <p className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                        {order.paymentMethod || "UPI"}
                      </p>
                    </div>
                  </div>

                  {isCancelled ? (
                    <div className="flex items-center justify-between bg-red-50 px-4 py-3 rounded-2xl">
                      <p className="font-bold text-red-700 text-xs">This order was cancelled.</p>
                      <button
                        disabled={busyId === order.id}
                        onClick={() => handleDeleteOrder(order.id)}
                        className="px-3 py-1.5 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-700 transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      {/* 4-Step Progress Tracker */}
                      <div className="py-4">
                        <div className="grid grid-cols-4 gap-2 relative">
                          {steps.map((step, idx) => {
                            const isCompleted = idx <= currentStep;
                            return (
                              <div key={step} className="flex flex-col items-center text-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-md ${
                                  isCompleted ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-400"
                                }`}>
                                  {idx === 0 && <PackageCheck className="w-5 h-5" />}
                                  {idx === 1 && <ChefHat className="w-5 h-5" />}
                                  {idx === 2 && <Bike className="w-5 h-5" />}
                                  {idx === 3 && <CheckCircle2 className="w-5 h-5" />}
                                </div>
                                <span className={`text-xs font-bold mt-2 ${isCompleted ? "text-orange-600" : "text-gray-400"}`}>
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {order.status === "Order Placed" && (
                        <div className="flex justify-end pt-2">
                          <button
                            disabled={busyId === order.id}
                            onClick={() => handleCancelOrder(order.id)}
                            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Cancel Order</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Items List */}
                  <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-gray-700 uppercase mb-3">Ordered Items</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl">
                          <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover" />
                          <div className="flex-1 text-xs">
                            <p className="font-bold text-gray-900">{item.name}</p>
                            <p className="text-gray-500">Qty: {item.quantity} × ₹{item.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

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
