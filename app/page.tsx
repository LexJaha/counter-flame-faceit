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
    return user ? <PlayerDashboard playerName={playerName} email={user?.email} onSignOut={signOut} /> : () => listener.subscription.unsubscribe();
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

  return (
    <main className="arena-app">
      <div className="arena-atmosphere" aria-hidden="true">
        <div className="atmo-glow atmo-one"/><div className="atmo-glow atmo-two"/><div className="atmo-glow atmo-three"/>
        <div className="atmo-grid"/><div className="atmo-noise"/>
      </div>

      <header className="arena-nav">
        <a className="arena-brand" href="#top" aria-label="Counter Flame home">
          <span className="arena-brand-mark"><img src="/counterflame-logo.svg" alt=""/></span>
          <span className="arena-brand-copy">COUNTER<span>FLAME</span><small>COMPETITIVE NETWORK</small></span>
        </a>
        <nav className={mobileOpen ? "arena-links arena-links-open" : "arena-links"}>
          <button onClick={() => scrollTo("arena")}>THE ARENA</button>
          <button onClick={() => scrollTo("formats")}>GAME MODES</button>
          <button onClick={() => scrollTo("standard")}>OUR STANDARD</button>
          <button onClick={() => scrollTo("faq")}>SUPPORT</button>
        </nav>
        <div className="arena-nav-actions">
          {user ? <><span className="arena-user-chip"><i/>{playerName}</span><button className="arena-login" onClick={signOut}><LogOut size={14}/> SIGN OUT</button></> :
            <><button className="arena-login" onClick={() => openAuth("signin")}>LOG IN</button><button className="arena-register" onClick={() => openAuth("signup")}>JOIN THE ARENA <ArrowUpRight size={15}/></button></>}
          <button className="arena-mobile-toggle" aria-label="Toggle navigation" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>

      <section className="arena-hero" id="top">
        <div className="hero-left">
          <div className="hero-kicker"><span className="kicker-pulse"/> INDEPENDENT COMPETITIVE NETWORK <b>EST. 2026</b></div>
          <h1>BUILT TO<br/><em>OUTPLAY.</em></h1>
          <p className="arena-lead">Your next chapter starts here. Create your player identity, assemble your squad and prepare to compete in the Counter Flame arena.</p>
          <div className="arena-hero-actions">
            <button className="arena-cta" onClick={() => user ? scrollTo("formats") : openAuth("signup")}>{user ? "ENTER THE ARENA" : "CREATE PLAYER ID"} <ArrowRight size={17}/></button>
            <button className="arena-text-action" onClick={() => user ? scrollTo("formats") : openAuth("signin")}>I HAVE AN ACCOUNT <ArrowUpRight size={14}/></button>
          </div>
          <div className="hero-proof">
            <div><ShieldCheck size={16}/><span>FAIR PLAY<br/><b>BY DESIGN</b></span></div>
            <div><Gauge size={16}/><span>SKILL FIRST<br/><b>ALWAYS</b></span></div>
            <div><Globe2 size={16}/><span>BUILT FOR<br/><b>THE COMMUNITY</b></span></div>
          </div>
        </div>

        <div className="hero-right" aria-label="Counter Flame arena visual">
          <div className="hero-radar"><div className="radar-ring radar-a"/><div className="radar-ring radar-b"/><div className="radar-ring radar-c"/><div className="radar-sweep"/></div>
          <div className="hero-logo-halo"/>
          <div className="hero-logo-frame"><img src="/counterflame-logo.svg" alt="Counter Flame"/></div>
          <div className="hero-float-card float-top"><span className="float-icon"><Activity size={15}/></span><span><small>ARENA NETWORK</small><b>INITIALIZING</b></span><i className="float-status"/></div>
          <div className="hero-float-card float-bottom"><span className="float-icon orange"><Target size={15}/></span><span><small>YOUR NEXT MOVE</small><b>START YOUR JOURNEY</b></span><ArrowUpRight size={15}/></div>
          <div className="hero-coordinate">CF / 001 <span>—</span> COMPETITIVE DIVISION</div>
          <div className="hero-crosshair crosshair-one">✳</div><div className="hero-crosshair crosshair-two">+</div>
        </div>
        <div className="hero-scroll"><span>SCROLL TO EXPLORE</span><i/></div>
        <div className="hero-side-index">01 <span>/</span> 04</div>
      </section>

      {user && <section className="session-banner"><div className="session-emblem"><Crown size={19}/></div><div><small>AUTHENTICATED PLAYER</small><strong>WELCOME BACK, {playerName.toUpperCase()}</strong></div><button onClick={() => scrollTo("formats")}>OPEN ARENA <ArrowRight size={15}/></button></section>}

      <section className="arena-metrics" id="arena">
        <div className="metrics-intro"><span>COUNTER FLAME / NETWORK</span><b>THE NEXT<br/>COMPETITIVE<br/><i>STANDARD.</i></b></div>
        <div className="metric-cell"><span className="metric-icon"><Layers3 size={17}/></span><small>AVAILABLE FORMATS</small><strong>05</strong><em>1V1 THROUGH 5V5</em></div>
        <div className="metric-cell"><span className="metric-icon"><Crosshair size={17}/></span><small>BUILT AROUND</small><strong>SKILL</strong><em>COMPETITION FIRST</em></div>
        <div className="metric-cell"><span className="metric-icon"><Flame size={17}/></span><small>THE MISSION</small><strong>RISE</strong><em>MAKE YOUR NAME KNOWN</em></div>
      </section>

      <section className="modes-section" id="formats">
        <div className="section-topline"><span>02 / SELECT YOUR BATTLEFIELD</span><span>CHOOSE A FORMAT <ArrowDownMark/></span></div>
        <div className="modes-heading"><h2>FIND YOUR<br/><em>FORMATION.</em></h2><p>Different formats. One standard.<br/>Pick your squad size and get ready.</p></div>
        <div className="modes-grid">{modes.map(({size,title,copy,icon:Icon,detail},index)=><button key={size} className={selectedMode===size?"mode-tile mode-selected":"mode-tile"} onClick={()=>setSelectedMode(size)}>
          <div className="mode-top"><span>0{index+1} / FORMAT</span><Icon size={19}/></div>
          <div className="mode-number">{size}</div><div className="mode-title">{title}</div><p>{copy}</p>
          <div className="mode-bottom"><span>{selectedMode===size?"CURRENT SELECTION":detail}</span><ArrowUpRight size={15}/></div>
          <div className="mode-glow"/>
        </button>)}</div>
        <div className="mode-status"><span><i/> SELECTED FORMAT: <b>{selectedMode}</b></span><span>MATCHMAKING IS UNDER DEVELOPMENT — NO LIVE QUEUE YET</span></div>
      </section>

      <section className="standard-section" id="standard">
        <div className="standard-visual"><div className="standard-orbit orbit-outer"/><div className="standard-orbit orbit-inner"/><div className="standard-core"><img src="/counterflame-logo.svg" alt=""/></div><span className="standard-stamp">COUNTER FLAME / STANDARD 001</span><div className="standard-coordinate">FAIR PLAY <b>•</b> PROGRESS <b>•</b> RESPECT</div></div>
        <div className="standard-copy"><span className="section-eyebrow">03 / WHAT WE STAND FOR</span><h2>MORE THAN<br/><em>A MATCH.</em></h2><p>Competitive gaming deserves a platform built with intention. We are shaping Counter Flame around meaningful progression, fair competition and players who respect the game.</p>
          <div className="standard-points"><div><span><ShieldCheck size={18}/></span><section><b>FAIR PLAY, ALWAYS</b><small>Clear standards. Respect at every level.</small></section><ArrowUpRight size={14}/></div><div><span><Trophy size={18}/></span><section><b>PROGRESS WITH PURPOSE</b><small>Your record should mean something.</small></section><ArrowUpRight size={14}/></div><div><span><Users size={18}/></span><section><b>BUILT AROUND PLAYERS</b><small>Bring your team. Build your legacy.</small></section><ArrowUpRight size={14}/></div></div>
        </div>
      </section>

      <section className="final-call"><div className="final-call-glow"/><div className="final-call-mark"><img src="/counterflame-logo.svg" alt=""/></div><span className="section-eyebrow">04 / YOUR PLACE IS WAITING</span><h2>THE ARENA<br/><em>IS YOURS.</em></h2><p>Create your player identity. The next chapter begins with you.</p><button className="arena-cta" onClick={() => user ? scrollTo("formats") : openAuth("signup")}>{user ? "EXPLORE FORMATS" : "JOIN COUNTER FLAME"} <ArrowRight size={17}/></button><div className="final-watermark">CF</div></section>

      <section className="arena-faq" id="faq"><div><span className="section-eyebrow">05 / NEED TO KNOW</span><h2>THE<br/><em>DETAILS.</em></h2></div><div className="faq-rows"><details><summary>How do I create my player identity?<ChevronDown size={17}/></summary><p>Choose CREATE PLAYER ID, enter your player name, email and password, then complete the email verification step.</p></details><details><summary>Why haven't I received a verification email?<ChevronDown size={17}/></summary><p>Check Spam and Promotions. New public signups also require a configured email delivery provider; the default Supabase mailer only sends to authorized team addresses.</p></details><details><summary>Are ranked matches live?<ChevronDown size={17}/></summary><p>Not yet. Matchmaking, ranked queues and player statistics are still under development. We will not display fake live player counts.</p></details></div></section>

      <footer className="arena-footer"><a className="arena-brand" href="#top"><span className="arena-brand-mark"><img src="/counterflame-logo.svg" alt=""/></span><span className="arena-brand-copy">COUNTER<span>FLAME</span><small>COMPETITIVE NETWORK</small></span></a><span>BUILT FOR THE COMPETITIVE SPIRIT.</span><span>© 2026 COUNTER FLAME</span></footer>

      {authOpen && <div className="gate-backdrop" role="presentation" onMouseDown={(event) => {if(event.target===event.currentTarget)setAuthOpen(false);}}>
        <section className="gate-card" role="dialog" aria-modal="true" aria-labelledby="gate-title">
          <button className="gate-close" onClick={() => setAuthOpen(false)} aria-label="Close"><X size={18}/></button>
          <div className="gate-brand"><span><img src="/counterflame-logo.svg" alt=""/></span><b>COUNTER<span>FLAME</span></b></div>
          <div className="gate-kicker"><i/> SECURE PLAYER ACCESS</div>
          <h2 id="gate-title">{awaitingVerification?"CHECK YOUR":"{".length===0?"":" "}{awaitingVerification?"INBOX":authMode==="signup"?"CREATE YOUR":"WELCOME BACK"}<br/><em>{awaitingVerification?"VERIFY YOUR EMAIL":authMode==="signup"?"PLAYER ID":"PLAYER ID"}</em></h2>
          <p className="gate-intro">{awaitingVerification?"We sent a verification request to:":authMode==="signup"?"Your competitive identity starts here.":"Sign in to continue your journey."}</p>
          {awaitingVerification && <div className="verification-address"><Mail size={15}/><b>{email}</b></div>}
          <div className="gate-tabs"><button className={!awaitingVerification&&authMode==="signup"?"active":""} onClick={()=>{setAwaitingVerification(false);setAuthMode("signup");setMessage("");}}>CREATE ACCOUNT</button><button className={!awaitingVerification&&authMode==="signin"?"active":""} onClick={()=>{setAwaitingVerification(false);setAuthMode("signin");setMessage("");}}>LOG IN</button></div>
          <form className="gate-form" onSubmit={submitAuth}>
            {!awaitingVerification && authMode==="signup" && <label>PLAYER NAME<input autoComplete="nickname" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your in-game identity" minLength={3} maxLength={20} required/></label>}
            {!awaitingVerification && <label>EMAIL ADDRESS<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label>}
            {!awaitingVerification && <label>PASSWORD<div className="gate-password"><input type={showPassword?"text":"password"} autoComplete={authMode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 8 characters" minLength={8} required/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>}
            {awaitingVerification && <label>6-DIGIT EMAIL CODE<input className="otp-field" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" maxLength={6} required/></label>}
            {message && <div className={messageType==="success"?"gate-message gate-success":"gate-message"}>{messageType==="success"&&<CheckCircle2 size={16}/>}<span>{message}</span></div>}
            <button className="gate-submit" type="submit" disabled={busy}>{busy?"PLEASE WAIT...":awaitingVerification?"VERIFY EMAIL":authMode==="signup"?"CREATE PLAYER ACCOUNT":"LOG IN"} <ArrowRight size={17}/></button>
          </form>
          {awaitingVerification && <button className="resend-code" onClick={resendCode} disabled={busy}><RefreshCw size={14}/> RESEND VERIFICATION EMAIL</button>}
          <div className="gate-security"><LockKeyhole size={14}/><span>Your password is handled securely by Supabase Auth. Never share it with anyone.</span></div>
          {!awaitingVerification && <div className="gate-switch">{authMode==="signup"?"Already have an account?":"New to Counter Flame?"}<button onClick={()=>{setAuthMode(authMode==="signup"?"signin":"signup");setMessage("");}}>{authMode==="signup"?"LOG IN":"CREATE ACCOUNT"}</button></div>}
        </section>
      </div>}
    </main>
  );
}

function ArrowDownMark(){return <span className="arrow-down-mark">↓</span>}
