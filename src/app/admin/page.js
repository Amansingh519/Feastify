"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  AlertCircle,
  ArrowRight,
  BadgeIndianRupee,
  Check,
  ChefHat,
  ClipboardList,
  Clock3,
  LoaderCircle,
  Package,
  Plus,
  Utensils,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { mockMenu } from "@/data/mockMenu";
import { db } from "@/lib/firebase";

const ORDER_STATUSES = [
  "Order Placed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];
const MENU_CATEGORIES = [
  "Pizza",
  "Burgers",
  "Indian Thali",
  "Biryani",
  "Beverages",
  "Desserts",
];
const EMPTY_DISH = {
  name: "",
  category: "Pizza",
  price: "",
  prepTime: "20 mins",
  rating: "4.5",
  isVeg: true,
  image: "",
  description: "",
  fullDescription: "",
  ingredients: "",
};

function getTimestamp(value) {
  if (value?.toDate) return value.toDate().getTime();
  const timestamp = new Date(value || 0).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatOrderDate(value) {
  const timestamp = getTimestamp(value);
  return timestamp
    ? new Date(timestamp).toLocaleString()
    : "Date unavailable";
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function StatCard({ title, value, icon: Icon, detail }) {
  return (
    <article className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-black text-gray-900">{value}</p>
          <p className="mt-1 text-xs font-medium text-gray-400">{detail}</p>
        </div>
        <span className="rounded-2xl bg-orange-50 p-3 text-orange-600">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "amansin522@gmail.com").toLowerCase();
  const isAuthorized = Boolean(
    user &&
    (user.email?.toLowerCase() === adminEmail || user.role === "admin")
  );
  const [accessNotice, setAccessNotice] = useState(false);
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [orderError, setOrderError] = useState("");
  const [menuError, setMenuError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyOrderId, setBusyOrderId] = useState("");
  const [savingDish, setSavingDish] = useState(false);
  const [syncingMenu, setSyncingMenu] = useState(false);
  const [editingDishId, setEditingDishId] = useState("");
  const [dishForm, setDishForm] = useState(EMPTY_DISH);
  const automaticMenuSyncStarted = useRef(false);

  const syncDefaultMenu = useCallback(async () => {
    if (!db) {
      setMenuError("Firebase is not configured. The menu cannot be synced.");
      return;
    }
    setMenuError("");
    setNotice("");
    setSyncingMenu(true);
    try {
      const snapshot = await getDocs(collection(db, "menu"));
      const existingNames = new Set(
        snapshot.docs
          .map((menuDoc) => String(menuDoc.data().name || "").trim().toLocaleLowerCase())
          .filter(Boolean)
      );
      const missingItems = mockMenu.filter(
        (item) => !existingNames.has(item.name.trim().toLocaleLowerCase())
      );

      if (missingItems.length === 0) {
        setNotice("All default dishes are already in the Firestore menu.");
        return;
      }

      const existingIds = new Set(snapshot.docs.map((menuDoc) => menuDoc.id));
      const conflictingItem = missingItems.find((item) => existingIds.has(`default-${item.id}`));
      if (conflictingItem) {
        setMenuError(`Could not sync "${conflictingItem.name}" because its default Firestore document ID is already in use.`);
        return;
      }

      const batch = writeBatch(db);
      missingItems.forEach((item) => {
        const { id, ...dish } = item;
        batch.set(doc(db, "menu", `default-${id}`), dish);
      });
      await batch.commit();
      setNotice(`Added ${missingItems.length} missing default ${missingItems.length === 1 ? "dish" : "dishes"} to Firestore.`);
    } catch (error) {
      console.error("Error syncing default Firestore menu:", error);
      setMenuError("Could not sync the default menu. Please check Firestore permissions and try again.");
    } finally {
      setSyncingMenu(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || isAuthorized) return undefined;
    setAccessNotice(true);
    const timer = window.setTimeout(() => {
      router.replace(user ? "/" : "/login");
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthorized, router, user]);

  useEffect(() => {
    if (!isAuthorized || !db) {
      setLoadingOrders(false);
      setLoadingMenu(false);
      return undefined;
    }

    const ordersQuery = query(collection(db, "orders"));
    const stopOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const firestoreOrders = snapshot.docs
          .map((orderDoc) => ({ ...orderDoc.data(), id: orderDoc.id }))
          .sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt));
        setOrders(firestoreOrders);
        setOrderError("");
        setLoadingOrders(false);
      },
      (error) => {
        console.error("Error listening to Firestore orders:", error);
        setOrderError("Unable to load orders. Check your Firestore access and order indexes.");
        setLoadingOrders(false);
      }
    );
    const stopMenu = onSnapshot(
      collection(db, "menu"),
      (snapshot) => {
        setMenuItems(snapshot.docs.map((menuDoc) => ({
          ...menuDoc.data(),
          id: menuDoc.id,
        })));
        setMenuError("");
        setLoadingMenu(false);
        if (snapshot.size < 15 && !automaticMenuSyncStarted.current) {
          automaticMenuSyncStarted.current = true;
          void syncDefaultMenu();
        }
      },
      (error) => {
        console.error("Error listening to Firestore menu:", error);
        setMenuError("Unable to load the menu. Check your Firestore access.");
        setLoadingMenu(false);
      }
    );

    return () => {
      stopOrders();
      stopMenu();
    };
  }, [isAuthorized, syncDefaultMenu]);

  const stats = useMemo(() => {
    const revenue = orders.reduce(
      (sum, order) => order.status === "Cancelled"
        ? sum
        : sum + Number(order.grandTotal ?? order.totalAmount ?? 0),
      0
    );
    const activeOrders = orders.filter(
      (order) => order.status !== "Delivered" && order.status !== "Cancelled"
    ).length;
    return { revenue, totalOrders: orders.length, activeOrders };
  }, [orders]);

  const updateOrder = async (orderId, status) => {
    if (!db) {
      setOrderError("Firebase is not configured. Order updates are unavailable.");
      return;
    }
    setBusyOrderId(orderId);
    setOrderError("");
    try {
      await updateDoc(doc(db, "orders", orderId), { status });
    } catch (error) {
      console.error("Error updating order status:", error);
      setOrderError("Could not update the order status. Please try again.");
    } finally {
      setBusyOrderId("");
    }
  };

  const deleteOrder = async (orderId) => {
    if (!db || !window.confirm("Are you sure you want to delete this order?")) return;
    setBusyOrderId(orderId);
    setOrderError("");
    try {
      await deleteDoc(doc(db, "orders", orderId));
      setNotice("Order deleted successfully.");
    } catch (error) {
      console.error("Error deleting order:", error);
      setOrderError("Could not delete the order. Please try again.");
    } finally {
      setBusyOrderId("");
    }
  };

  const submitDish = async (event) => {
    event.preventDefault();
    if (!db) {
      setMenuError("Firebase is not configured. Menu changes are unavailable.");
      return;
    }
    const price = Number(dishForm.price);
    const rating = Number(dishForm.rating);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(rating) || rating < 0 || rating > 5) {
      setMenuError("Enter a valid positive price and a rating from 0 to 5.");
      return;
    }

    const dish = {
      name: dishForm.name.trim(),
      category: dishForm.category,
      price,
      prepTime: dishForm.prepTime.trim(),
      rating,
      isVeg: dishForm.isVeg,
      image: dishForm.image.trim(),
      description: dishForm.description.trim(),
      fullDescription: dishForm.fullDescription.trim(),
      ingredients: dishForm.ingredients.split(",").map((value) => value.trim()).filter(Boolean),
      inStock: editingDishId
        ? menuItems.find((item) => item.id === editingDishId)?.inStock !== false
        : true,
    };

    setSavingDish(true);
    setMenuError("");
    setNotice("");
    try {
      if (editingDishId) {
        await updateDoc(doc(db, "menu", editingDishId), dish);
        setNotice("Dish updated.");
      } else {
        await addDoc(collection(db, "menu"), dish);
        setNotice("Dish added to the menu.");
      }
      setDishForm(EMPTY_DISH);
      setEditingDishId("");
    } catch (error) {
      console.error("Error saving menu item:", error);
      setMenuError("Could not save this dish. Please try again.");
    } finally {
      setSavingDish(false);
    }
  };

  const editDish = (item) => {
    setEditingDishId(item.id);
    setDishForm({
      name: item.name || "",
      category: item.category || MENU_CATEGORIES[0],
      price: String(item.price ?? ""),
      prepTime: item.prepTime || "20 mins",
      rating: String(item.rating ?? 4.5),
      isVeg: item.isVeg !== false,
      image: item.image || "",
      description: item.description || "",
      fullDescription: item.fullDescription || "",
      ingredients: (item.ingredients || []).join(", "),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleStock = async (item) => {
    if (!db) return;
    setMenuError("");
    try {
      await updateDoc(doc(db, "menu", item.id), { inStock: item.inStock === false });
    } catch (error) {
      console.error("Error updating stock status:", error);
      setMenuError("Could not update stock status. Please try again.");
    }
  };

  const removeDish = async (item) => {
    if (!db || !window.confirm(`Delete "${item.name}" from the menu?`)) return;
    setMenuError("");
    try {
      await deleteDoc(doc(db, "menu", item.id));
      setNotice(`${item.name} was deleted.`);
    } catch (error) {
      console.error("Error deleting menu item:", error);
      setMenuError("Could not delete this dish. Please try again.");
    }
  };

  if (authLoading || (!isAuthorized && !accessNotice)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-24 text-center text-gray-500">
          Checking admin access...
        </main>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-24">
          <div role="alert" className="rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm">
            <AlertCircle className="mx-auto h-10 w-10 text-orange-500" />
            <h1 className="mt-4 text-2xl font-black text-gray-900">Admin access only</h1>
            <p className="mt-2 text-sm text-gray-500">
              Redirecting you to {user ? "the home page" : "sign in"}...
            </p>
          </div>
        </main>
      </div>
    );
  }

  const tabs = [
    { id: "orders", label: "Live Orders", icon: ClipboardList },
    { id: "menu", label: "Menu Manager", icon: Utensils },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-600">Restaurant workspace</p>
            <h1 className="mt-2 text-3xl font-black text-gray-900 sm:text-4xl">Admin Dashboard</h1>
            <p className="mt-2 text-sm text-gray-500">Manage live orders and keep your menu up to date.</p>
          </div>
          {user?.email && (
            <p className="rounded-xl border border-orange-100 bg-white px-4 py-2 text-sm font-semibold text-gray-600">
              Signed in as <span className="text-gray-900">{user.email}</span>
            </p>
          )}
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total Revenue (₹)" value={money(stats.revenue)} icon={BadgeIndianRupee} detail="Excludes cancelled orders" />
          <StatCard title="Total Orders" value={stats.totalOrders} icon={Package} detail="All recorded orders" />
          <StatCard title="Active / Pending Orders" value={stats.activeOrders} icon={Clock3} detail="Not yet delivered or cancelled" />
          <StatCard title="Total Menu Items" value={menuItems.length} icon={ChefHat} detail="Currently in Firestore" />
        </section>

        <div className="mb-6 flex gap-2 rounded-2xl border border-orange-100 bg-white p-2 shadow-sm">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                activeTab === id
                  ? "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md"
                  : "text-gray-600 hover:bg-orange-50 hover:text-orange-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {!db && (
          <div role="alert" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
            Firebase is not configured. Connect Firebase to manage live orders and menu items.
          </div>
        )}
        {(orderError || menuError) && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {activeTab === "orders" ? orderError : menuError}
          </div>
        )}
        {notice && (
          <div role="status" className="mb-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            <Check className="h-4 w-4" /> {notice}
          </div>
        )}

        {activeTab === "orders" ? (
          <section className="space-y-4">
            {loadingOrders ? (
              <LoadingPanel label="Loading live orders..." />
            ) : orders.length === 0 ? (
              <EmptyPanel title="No orders yet" message="New customer orders will appear here in real time." />
            ) : orders.map((order) => {
              const nextStatus = ORDER_STATUSES[ORDER_STATUSES.indexOf(order.status) + 1];
              return (
                <article key={order.id} className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-orange-600">Order ID</p>
                      <h2 className="mt-1 break-all text-lg font-black text-gray-900">{order.id}</h2>
                      <p className="mt-2 text-sm font-bold text-gray-800">{order.customerName || "Customer"}</p>
                      <p className="text-sm text-gray-500">{order.customerEmail || "Email not provided"}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-2xl font-black text-orange-600">{money(order.grandTotal ?? order.totalAmount)}</p>
                      <div className="mt-1 flex flex-wrap items-center sm:justify-end gap-1.5">
                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800">
                          {order.paymentMethod || "UPI"}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          (order.paymentStatus || "Paid") === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {order.paymentStatus || "Paid"} {order.transactionId ? `(${order.transactionId})` : ""}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">{formatOrderDate(order.createdAt)}</p>
                    </div>
                  </div>

                  <div className="grid gap-5 py-4 md:grid-cols-[1fr_1.2fr]">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-500">Delivery Address</h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{order.address || "Address not provided"}</p>
                      {order.phone && <p className="mt-1 text-sm text-gray-500">Phone: {order.phone}</p>}
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-500">Ordered Items</h3>
                      {order.items?.length ? (
                        <ul className="mt-2 space-y-2">
                          {order.items.map((item, index) => (
                            <li key={`${item.id || item.name}-${index}`} className="flex justify-between gap-3 rounded-xl bg-gray-50 px-3 py-2 text-sm">
                              <span className="font-semibold text-gray-800">{item.name || "Menu item"}</span>
                              <span className="shrink-0 font-bold text-gray-600">× {item.quantity || 1}</span>
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-2 text-sm text-gray-500">No item details available.</p>}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex items-center gap-3 text-sm font-bold text-gray-700">
                      Status
                      <select
                        value={ORDER_STATUSES.includes(order.status) ? order.status : "Order Placed"}
                        disabled={busyOrderId === order.id}
                        onChange={(event) => updateOrder(order.id, event.target.value)}
                        className="rounded-xl border border-orange-200 bg-white px-3 py-2 font-semibold text-gray-800 outline-none focus:border-orange-500"
                      >
                        {ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {nextStatus && nextStatus !== "Cancelled" && order.status !== "Cancelled" && (
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => updateOrder(order.id, nextStatus)}
                          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                          {busyOrderId === order.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                          Mark {nextStatus} <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                      {order.status !== "Cancelled" && order.status !== "Delivered" && (
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => updateOrder(order.id, "Cancelled")}
                          className="rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Cancel Order
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyOrderId === order.id}
                        onClick={() => deleteOrder(order.id)}
                        className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Delete Order
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <form onSubmit={submitDish} className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-orange-600">
                    {editingDishId ? "Update menu item" : "Create menu item"}
                  </p>
                  <h2 className="mt-1 text-xl font-black text-gray-900">{editingDishId ? "Edit Dish" : "Add New Dish"}</h2>
                </div>
                {editingDishId && (
                  <button
                    type="button"
                    onClick={() => { setEditingDishId(""); setDishForm(EMPTY_DISH); }}
                    className="text-sm font-bold text-gray-500 hover:text-gray-900"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Dish name" className="sm:col-span-2">
                  <input required value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} className={inputClass} placeholder="e.g. Garden Veg Pizza" />
                </FormField>
                <FormField label="Category">
                  <select value={dishForm.category} onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })} className={inputClass}>
                    {MENU_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </FormField>
                <FormField label="Price (₹)">
                  <input required min="1" step="1" type="number" value={dishForm.price} onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })} className={inputClass} placeholder="299" />
                </FormField>
                <FormField label="Prep time">
                  <input required value={dishForm.prepTime} onChange={(e) => setDishForm({ ...dishForm, prepTime: e.target.value })} className={inputClass} placeholder="20 mins" />
                </FormField>
                <FormField label="Rating (0–5)">
                  <input required min="0" max="5" step="0.1" type="number" value={dishForm.rating} onChange={(e) => setDishForm({ ...dishForm, rating: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Image URL" className="sm:col-span-2">
                  <input required type="url" value={dishForm.image} onChange={(e) => setDishForm({ ...dishForm, image: e.target.value })} className={inputClass} placeholder="https://..." />
                </FormField>
                <FormField label="Short description" className="sm:col-span-2">
                  <textarea required rows="2" value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Full description" className="sm:col-span-2">
                  <textarea rows="3" value={dishForm.fullDescription} onChange={(e) => setDishForm({ ...dishForm, fullDescription: e.target.value })} className={inputClass} />
                </FormField>
                <FormField label="Ingredients (comma-separated)" className="sm:col-span-2">
                  <textarea rows="2" value={dishForm.ingredients} onChange={(e) => setDishForm({ ...dishForm, ingredients: e.target.value })} className={inputClass} placeholder="Mozzarella, basil, tomato sauce" />
                </FormField>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 px-3 py-3 text-sm font-bold text-gray-700 sm:col-span-2">
                  <input type="checkbox" checked={dishForm.isVeg} onChange={(e) => setDishForm({ ...dishForm, isVeg: e.target.checked })} className="h-4 w-4 accent-orange-500" />
                  Vegetarian dish
                </label>
              </div>
              <button
                type="submit"
                disabled={savingDish}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3 font-black text-white shadow-md disabled:opacity-60"
              >
                {savingDish ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {savingDish ? "Saving..." : editingDishId ? "Save Dish Changes" : "Add Dish"}
              </button>
            </form>

            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-black text-gray-900">Current Menu</h2>
                  <p className="mt-1 text-sm text-gray-500">{menuItems.length} dishes in Firestore</p>
                </div>
                <button
                  type="button"
                  onClick={syncDefaultMenu}
                  disabled={syncingMenu || loadingMenu || !db}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-black text-white shadow-md hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {syncingMenu ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                  {syncingMenu ? "Syncing Menu..." : "Sync Default Dishes (25+)"}
                </button>
              </div>
              {loadingMenu ? (
                <LoadingPanel label="Loading menu..." />
              ) : menuItems.length === 0 ? (
                <EmptyPanel title="Your Firestore menu is empty" message="Seed the default menu or add your first dish." />
              ) : menuItems.map((item) => (
                <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                  <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl bg-gray-100 object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-gray-900">{item.name}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                        item.inStock === false ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
                      }`}>
                        {item.inStock === false ? "Out of Stock" : "In Stock"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-gray-500">{item.category} · {item.prepTime || "20 mins"} · ★ {item.rating || "4.5"}</p>
                    <p className="mt-1 text-lg font-black text-orange-600">{money(item.price)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => toggleStock(item)} className="rounded-lg border border-orange-200 px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50">
                      {item.inStock === false ? "Mark In Stock" : "Mark Out of Stock"}
                    </button>
                    <button type="button" onClick={() => editDish(item)} className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200">
                      Edit
                    </button>
                    <button type="button" onClick={() => removeDish(item)} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100">
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const inputClass = "mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

function FormField({ label, className = "", children }) {
  return (
    <label className={`block text-xs font-bold text-gray-600 ${className}`}>
      {label}
      {children}
    </label>
  );
}

function LoadingPanel({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-3xl border border-orange-100 bg-white p-12 text-sm font-semibold text-gray-500">
      <LoaderCircle className="h-5 w-5 animate-spin text-orange-500" />
      {label}
    </div>
  );
}

function EmptyPanel({ title, message }) {
  return (
    <div className="rounded-3xl border border-orange-100 bg-white p-12 text-center shadow-sm">
      <Utensils className="mx-auto h-9 w-9 text-orange-400" />
      <h2 className="mt-3 font-black text-gray-900">{title}</h2>
      <p className="mt-1 text-sm text-gray-500">{message}</p>
    </div>
  );
}
