"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient, type User } from "@supabase/supabase-js";
import PlayerDashboard from "./player-dashboard";
import {
  ArrowRight, ArrowUpRight, Activity, ChevronDown, Crosshair, Crown,
  Gamepad2, Globe2, Menu, ShieldCheck, Sparkles, Swords, Trophy, Users,
  X, Zap, LogOut, Eye, EyeOff, CheckCircle2, Radar, Flame, Target,
  LockKeyhole, Mail, RefreshCw, Orbit, Gauge, Layers3
} from "lucide-react";

const modes = [
  { size: "1V1", title: "DUEL", copy: "Pure mechanics. No excuses.", icon: Crosshair, detail: "Individual skill" },
  { size: "2V2", title: "DUO", copy: "Two minds. One objective.", icon: Users, detail: "Tactical chemistry" },
  { size: "3V3", title: "TRIO", copy: "Tempo, timing, teamwork.", icon: Swords, detail: "Fast coordination" },
  { size: "4V4", title: "SQUAD", copy: "Control the map together.", icon: ShieldCheck, detail: "Team discipline" },
  { size: "5V5", title: "FULL TEAM", copy: "The complete competitive test.", icon: Trophy, detail: "Full competition" },
];

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [otp, setOtp] = useState("");
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState("5V5");

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  const openAuth = (mode: "signin" | "signup") => {
    setAuthMode(mode);
    setMessage("");
    setPassword("");
    setOtp("");
    setAwaitingVerification(false);
    setAuthOpen(true);
    setMobileOpen(false);
  };

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    if (!supabase) {
      setMessageType("error");
      setMessage("Account service is not configured. Please try again later.");
      return;
    }
    if (awaitingVerification) {
      if (!/^\d{6}$/.test(otp)) {
        setMessageType("error");
        setMessage("Enter the 6-digit verification code from your email.");
        return;
      }
      setBusy(true);
      try {
        const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: otp, type: "signup" });
        if (error) throw error;
        setUser(data.user);
        setAwaitingVerification(false);
        setAuthOpen(false);
        setOtp("");
      } catch (error) {
        setMessageType("error");
        setMessage(error instanceof Error ? error.message : "That code could not be verified. Try again.");
      } finally {
        setBusy(false);
      }
      return;
    }
    if (authMode === "signup" && username.trim().length < 3) {
      setMessageType("error");
      setMessage("Your player name must be at least 3 characters.");
      return;
    }
    if (password.length < 8) {
      setMessageType("error");
      setMessage("Use a password with at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { username: username.trim() },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        if (data.session) {
          setUser(data.user);
          setAuthOpen(false);
        } else {
          setAwaitingVerification(true);
          setMessageType("success");
          setMessage("Your account is reserved. Enter the 6-digit code sent to your email. If your email contains a confirmation link instead, open that link.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setUser(data.user);
        setAuthOpen(false);
      }
    } catch (error) {
      setMessageType("error");
      const raw = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setMessage(raw.toLowerCase().includes("fetch") ? "The account server could not be reached. Check your connection and try again." : raw);
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    if (!supabase || !email.trim()) return;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      setMessageType("success");
      setMessage("A new verification email was requested. Check Inbox, Spam and Promotions.");
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? error.message : "The verification email could not be requested.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const playerName = user?.user_metadata?.username || user?.email?.split("@")[0] || "PLAYER";

  return <PlayerDashboard playerName={playerName} email={user?.email} />;
}

function ArrowDownMark(){return <span className="arrow-down-mark">↓</span>}
