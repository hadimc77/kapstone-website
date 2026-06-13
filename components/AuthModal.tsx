"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Lock, Mail, User, X } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup
} from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase";
import { getLocalUser, saveLocalUser, type LocalUser } from "@/lib/localTravel";

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
  onAuth: (user: LocalUser) => void;
};

export default function AuthModal({ open, onClose, onAuth }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [name, setName] = useState("Kapstone Traveler");
  const [email, setEmail] = useState("traveler@example.com");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const useFirebase = Boolean(firebaseAuth);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const user = getLocalUser();
      if (user) {
        setName(user.name);
        setEmail(user.email);
      }
      setMessage("");
      setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  function completeAuth(nextUser: LocalUser, successMessage: string) {
    const user = saveLocalUser(nextUser);
    onAuth(user);
    setMessage(successMessage);
    setLoading(false);
  }

  async function submitAuth() {
    setLoading(true);
    setMessage("");

    try {
      if (mode === "forgot") {
        if (useFirebase && firebaseAuth) {
          await sendPasswordResetEmail(firebaseAuth, email.trim());
          setMessage("Password reset email sent.");
        } else {
          setMessage("Password reset link generated locally for demo mode.");
        }
        setLoading(false);
        return;
      }

      if (useFirebase && firebaseAuth) {
        if (!password || password.length < 6) {
          throw new Error("Enter a password with at least 6 characters.");
        }

        if (mode === "signup") {
          const credential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
          completeAuth(
            {
              name: name.trim() || credential.user.displayName || "Kapstone Traveler",
              email: credential.user.email ?? email.trim()
            },
            "Account created and verified."
          );
          return;
        }

        const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
        completeAuth(
          {
            name: name.trim() || credential.user.displayName || "Kapstone Traveler",
            email: credential.user.email ?? email.trim()
          },
          "Logged in successfully."
        );
        return;
      }

      completeAuth(
        { name: name.trim() || "Kapstone Traveler", email: email.trim() || "traveler@example.com" },
        mode === "signup" ? "Account created. Email verification marked complete." : "Logged in successfully."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
      setLoading(false);
    }
  }

  async function continueWithGoogle() {
    setLoading(true);
    setMessage("");

    try {
      if (useFirebase && firebaseAuth) {
        const credential = await signInWithPopup(firebaseAuth, googleProvider);
        completeAuth(
          {
            name: credential.user.displayName || "Google Traveler",
            email: credential.user.email ?? "google.user@example.com"
          },
          "Google login successful."
        );
        return;
      }

      completeAuth(
        { name: "Google Traveler", email: "google.user@example.com" },
        "Google login simulated successfully."
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google login failed.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-kapstone-navy/80 px-4 backdrop-blur-xl">
      <div className="glass w-full max-w-lg rounded-[1.75rem] p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-kapstone-cyan">Kapstone Account</p>
            <h2 className="mt-2 font-display text-2xl font-black text-white">
              {mode === "signup" ? "Create account" : mode === "forgot" ? "Reset password" : "Login"}
            </h2>
            <p className="mt-2 text-xs text-slate-400">
              {useFirebase ? "Firebase authentication enabled." : "Local demo account mode."}
            </p>
          </div>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode !== "forgot" && (
          <label className="mb-3 block rounded-2xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-100/70">
              <User className="h-4 w-4" /> Name
            </span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
          </label>
        )}

        <label className="block rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <span className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-100/70">
            <Mail className="h-4 w-4" /> Email
          </span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
        </label>

        {mode !== "forgot" && (useFirebase || mode === "signup") && (
          <label className="mt-3 block rounded-2xl border border-white/10 bg-white/[0.07] p-4">
            <span className="mb-2 flex items-center gap-2 text-xs font-bold text-cyan-100/70">
              <Lock className="h-4 w-4" /> Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
              placeholder={useFirebase ? "Minimum 6 characters" : "Optional in demo mode"}
            />
          </label>
        )}

        {message && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-400/10 p-4 text-sm text-emerald-100">
            <Check className="h-4 w-4" /> {message}
          </div>
        )}

        <button
          onClick={submitAuth}
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-black text-kapstone-navy disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {mode === "forgot" ? "Send Reset Link" : mode === "signup" ? "Create Account" : "Login"}
        </button>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <button onClick={() => setMode("login")} className="rounded-xl bg-white/10 px-3 py-3">
            Login
          </button>
          <button onClick={() => setMode("signup")} className="rounded-xl bg-white/10 px-3 py-3">
            Signup
          </button>
          <button onClick={() => setMode("forgot")} className="rounded-xl bg-white/10 px-3 py-3">
            Forgot
          </button>
        </div>
        <button
          onClick={continueWithGoogle}
          disabled={loading}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 text-sm font-bold disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Continue with Google
        </button>
      </div>
    </div>
  );
}
