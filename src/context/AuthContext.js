"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // Fallback to localStorage demo user if Firebase is not configured
      try {
        const savedUser = JSON.parse(localStorage.getItem("feastify-user") || "null");
        if (savedUser) setUser(savedUser);
      } catch {
        localStorage.removeItem("feastify-user");
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let role = "customer";
        let name = firebaseUser.displayName || "Food Lover";

        // Try fetching user role/details from Firestore if db is available
        if (db) {
          try {
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
              const data = userDoc.data();
              if (data.role) role = data.role;
              if (data.name) name = data.name;
            }
          } catch (err) {
            console.error("Error fetching user doc from Firestore:", err);
          }
        }

        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name,
          role,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = async (name, email, password) => {
    if (!isFirebaseConfigured || !auth) {
      // Demo fallback signup
      const newUser = { uid: `demo-${Date.now()}`, name, email, role: "customer" };
      setUser(newUser);
      localStorage.setItem("feastify-user", JSON.stringify(newUser));
      return newUser;
    }

    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, { displayName: name });

    if (db) {
      try {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          uid: firebaseUser.uid,
          name,
          email,
          role: "customer",
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Error creating user document in Firestore:", err);
      }
    }

    const userInfo = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name,
      role: "customer",
    };
    setUser(userInfo);
    return userInfo;
  };

  const login = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      // Demo fallback login
      const demoUser = { uid: `demo-${Date.now()}`, name: email.split("@")[0], email, role: "customer" };
      setUser(demoUser);
      localStorage.setItem("feastify-user", JSON.stringify(demoUser));
      return demoUser;
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    let role = "customer";
    let name = firebaseUser.displayName || email.split("@")[0];

    if (db) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.role) role = data.role;
          if (data.name) name = data.name;
        }
      } catch (err) {
        console.error("Error fetching user role on login:", err);
      }
    }

    const userInfo = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      name,
      role,
    };
    setUser(userInfo);
    return userInfo;
  };

  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      localStorage.removeItem("feastify-user");
      return;
    }

    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
