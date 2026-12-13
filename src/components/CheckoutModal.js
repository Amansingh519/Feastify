"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  CheckCircle2,
  Loader2,
  Copy,
  Lock,
  ArrowRight,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function CheckoutModal({ isOpen, onClose }) {
  const {
    placeOrder,
    showToast,
    subtotal,
    gst,
    deliveryFee,
    discount,
    grandTotal,
    appliedPromo,
  } = useCart();
  const { user } = useAuth();

  const [step, setStep] = useState(1); // 1: Delivery Details, 2: Payment Methods, "success": Confirmed
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("UPI"); // "UPI" | "Card" | "Netbanking" | "Cash on Delivery"
  const [upiId, setUpiId] = useState("");
  const [cardNum, setCardNum] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const [processing, setProcessing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [error, setError] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name && user.name !== "Guest") setFullName(user.name);
      if (user.displayName && !fullName) setFullName(user.displayName);
    }
  }, [user]);

  if (!isOpen) return null;

  const handleDeliverySubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError("Please fill in all delivery details.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }
    setError("");
    setStep(2);
  };
  const handlePaymentSubmit = async () => {
    if (paymentMethod === "Card") {
      if (!cardNum.trim() || cardNum.replace(/\s/g, "").length !== 16) {
        setError("Please enter a valid 16-digit card number.");
        return;
      }
      if (!cardExpiry.trim() || !cardCvv.trim() || !cardName.trim()) {
        setError("Please complete all card details.");
        return;
      }
    }
    setError("");
    setProcessing(true);

    setTimeout(async () => {
      try {
        const isPaid = paymentMethod !== "Cash on Delivery";
        const transactionId = isPaid ? `TXN_${Math.floor(10000000 + Math.random() * 90000000)}` : "COD";
        const paymentStatus = isPaid ? "Paid" : "Pending";

        const order = await placeOrder({
          customerName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          paymentMethod,
          paymentStatus,
          transactionId,
          totalAmount: grandTotal,
          promoCode: appliedPromo || null,
          discountAmount: discount,
        });

        setPlacedOrder({
          ...order,
          transactionId,
          paymentStatus,
        });
        setStep("success");
      } catch (err) {
        console.error("Order placement error:", err);
        setError("Failed to place order. Please try again.");
      } finally {
        setProcessing(false);
      }
    }, 1500);
  };

  const copyUpiId = () => {
    navigator.clipboard.writeText("feastify@upi");
    setCopiedUpi(true);
    showToast("UPI ID copied to clipboard!");
    setTimeout(() => setCopiedUpi(false), 2000);
  };
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !processing && onClose()} />

      <div className="min-h-screen px-4 text-center flex items-center justify-center my-8">
        <div className="inline-block w-full max-w-2xl bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all relative border border-orange-100 z-10">

          <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6" />
              <div>
                <h3 className="font-black text-lg">Feastify Secure Checkout</h3>
                <p className="text-xs text-orange-100">Powered by 100% Secure Razorpay-Style Gateway</p>
              </div>
            </div>
            {step !== "success" && !processing && (
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/20 text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            )}
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div role="alert" className="mb-6 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            {step !== "success" && (
              <div className="mb-6 space-y-2 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-gray-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-gray-900">
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span className="font-bold text-gray-900">₹{gst}</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between font-bold text-emerald-600">
                    <span>Promo Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gray-200 pt-2 font-black text-gray-900">
                  <span>Grand Total</span>
                  <span className="text-orange-600">₹{grandTotal}</span>
                </div>
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleDeliverySubmit} className="space-y-6">
                <div className="flex items-center justify-between border-b pb-4">
                  <h4 className="font-black text-gray-900 text-base flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">1</span>
                    Delivery Address & Contact
                  </h4>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                    Step 1 of 2
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        required
                        type="text"
                        placeholder="e.g. Aman Singh"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-orange-500 text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">10-Digit Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        required
                        type="tel"
                        maxLength="10"
                        placeholder="e.g. 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-orange-500 text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Delivery Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-4 w-4 h-4 text-gray-400" />
                      <textarea
                        required
                        rows="3"
                        placeholder="House no., Street name, Landmark, City, Pincode"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:border-orange-500 text-sm font-medium resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-orange-500/30 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b pb-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setStep(1)} className="text-xs font-bold text-gray-500 hover:text-orange-600 mr-2">
                      ← Back
                    </button>
                    <h4 className="font-black text-gray-900 text-base flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">2</span>
                      Choose Payment Method
                    </h4>
                  </div>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                    Amount: ₹{grandTotal}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: "UPI", label: "UPI", icon: Smartphone },
                    { id: "Card", label: "Card", icon: CreditCard },
                    { id: "Netbanking", label: "Netbanking", icon: Building2 },
                    { id: "Cash on Delivery", label: "COD", icon: Banknote },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all cursor-pointer ${
                        paymentMethod === id
                          ? "border-orange-500 bg-orange-50/80 text-orange-600 shadow-sm"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <Icon className="w-6 h-6 mb-1.5" />
                      <span className="text-xs font-bold">{label}</span>
                    </button>
                  ))}
                </div>

                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
                  {paymentMethod === "UPI" && (
                    <div className="space-y-4 text-center">
                      <p className="text-xs font-bold text-gray-600">Scan QR Code with any UPI App (GPay, PhonePe, Paytm)</p>
                      <div className="w-44 h-44 mx-auto bg-white p-3 rounded-2xl shadow-sm border border-gray-200 flex items-center justify-center">
                        <svg viewBox="0 0 120 120" className="w-full h-full text-gray-900">
                          <path fill="currentColor" d="M10 10h40v40H10zM20 20v20h20V20zM70 10h40v40H70zM80 20v20h20V20zM10 70h40v40H10zM20 80v20h20V80z"/>
                          <path fill="currentColor" d="M55 10h10v10H55zM55 30h10v10H55zM10 55h10v10H10zM30 55h10v10H30zM70 55h10v10H70zM90 55h10v10H90zM55 70h10v10H55zM55 90h10v10H55zM70 70h10v10H70zM100 70h10v10H100zM70 100h10v10H70zM90 100h10v10H90z"/>
                        </svg>
                      </div>

                      <div className="flex items-center justify-center gap-2">
                        <span className="text-xs font-semibold text-gray-500">UPI ID:</span>
                        <code className="bg-white px-3 py-1.5 rounded-xl border text-xs font-black text-gray-900">feastify@upi</code>
                        <button onClick={copyUpiId} className="p-1.5 rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {copiedUpi && <p className="text-[11px] font-bold text-emerald-600">Copied to clipboard!</p>}

                      <div>
                        <input
                          type="text"
                          placeholder="Or enter UPI ID (e.g. username@oksbi)"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm"
                        />
                      </div>
                    </div>
                  )}
                  {paymentMethod === "Card" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">Card Number</label>
                        <div className="relative">
                          <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            maxLength="19"
                            placeholder="4242 •••• •••• 4242"
                            value={cardNum}
                            onChange={(e) => setCardNum(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 rounded-xl border bg-white text-sm font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-600 mb-1">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            maxLength="5"
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm font-mono text-center"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-gray-600 mb-1">CVV</label>
                          <div className="relative">
                            <Lock className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="password"
                              maxLength="4"
                              placeholder="•••"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm font-mono text-center"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border bg-white text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "Netbanking" && (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-gray-600">Select Your Bank</p>
                      <div className="grid grid-cols-2 gap-2">
                        {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Bank", "Punjab National Bank"].map((bank) => (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`p-3 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                              selectedBank === bank
                                ? "border-orange-500 bg-orange-50 text-orange-700 shadow-sm"
                                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            <span>{bank}</span>
                            {selectedBank === bank && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {paymentMethod === "Cash on Delivery" && (
                    <div className="text-center py-4 space-y-2">
                      <span className="text-4xl">💵</span>
                      <h5 className="font-black text-gray-900 text-sm">Pay when your food arrives</h5>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Keep exact cash ready or scan the delivery executive&apos;s QR code upon delivery.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePaymentSubmit}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-base rounded-2xl shadow-xl shadow-orange-500/30 flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Processing & Verifying Payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay ₹{grandTotal} & Place Order</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {step === "success" && placedOrder && (
              <div className="text-center py-8 space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <h3 className="text-2xl font-black text-gray-900">Order Placed Successfully!</h3>
                  <p className="text-sm text-gray-500 mt-1">Thank you, {placedOrder.customerName}. Your food is being freshly prepared.</p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 text-left space-y-2 max-w-md mx-auto text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Order ID:</span>
                    <span className="font-mono font-bold text-gray-900">{placedOrder.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Transaction ID:</span>
                    <span className="font-mono font-bold text-orange-600">{placedOrder.transactionId}</span>
                  </div>
                  {placedOrder.discountAmount > 0 && (
                    <div className="flex justify-between font-bold text-emerald-600">
                      <span>Promo Discount</span>
                      <span>-₹{placedOrder.discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Payment Status:</span>
                    <span className={`font-bold ${placedOrder.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}`}>
                      {placedOrder.paymentStatus} ({placedOrder.paymentMethod})
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-black text-sm text-gray-900">
                    <span>Total Paid:</span>
                    <span className="text-orange-600">₹{placedOrder.grandTotal || placedOrder.totalAmount}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Link
                    href="/orders"
                    onClick={onClose}
                    className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                  >
                    <span>Track My Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
