"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createClient, type User } from "@supabase/supabase-js";
import {
  ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Crosshair, Crown,
  Gamepad2, Globe2, Menu, ShieldCheck, Sparkles, Swords, Trophy, Users,
  X, Zap, LogOut, Eye, EyeOff, CheckCircle2
} from "lucide-react";

const modes = [
  { size: "1V1", title: "DUEL", copy: "Prove it one on one.", icon: Crosshair },
  { size: "2V2", title: "DUO", copy: "Two players. One plan.", icon: Users },
  { size: "3V3", title: "TRIO", copy: "Make every move count.", icon: Swords },
  { size: "4V4", title: "SQUAD", copy: "Play as one.", icon: ShieldCheck },
  { size: "5V5", title: "FULL TEAM", copy: "The full competitive format.", icon: Trophy },
];

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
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
    setAuthOpen(true);
    setMobileOpen(false);
  };

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    if (!supabase) {
      setMessageType("error");
      setMessage("Account service is not configured yet. Please try again later.");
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
          setMessage("");
        } else {
          setMessageType("success");
          setMessage("Account created. Check your inbox and confirm your email before signing in.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setUser(data.user);
        setAuthOpen(false);
        setMessage("");
      }
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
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
    <main className="aurora-app">
      <div className="aurora-bg" aria-hidden="true"><div className="aurora-blob blob-a"/><div className="aurora-blob blob-b"/><div className="aurora-blob blob-c"/><div className="aurora-grid"/></div>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Counter Flame home"><span className="brand-symbol"><img src="/counterflame-logo.svg" alt=""/></span><span className="brand-type">COUNTER<span>FLAME</span><small>THE COMPETITIVE ARENA</small></span></a>
        <nav className={mobileOpen ? "nav-links nav-open" : "nav-links"}>
          <button onClick={() => scrollTo("arena")}>ARENA</button>
          <button onClick={() => scrollTo("formats")}>FORMATS</button>
          <button onClick={() => scrollTo("standard")}>OUR STANDARD</button>
          <button onClick={() => scrollTo("faq")}>FAQ</button>
        </nav>
        <div className="top-actions">
          {user ? <><span className="signed-in"><i/>{playerName}</span><button className="nav-login" onClick={signOut}><LogOut size={15}/> SIGN OUT</button></> : <><button className="nav-login" onClick={() => openAuth("signin")}>LOG IN</button><button className="nav-register" onClick={() => openAuth("signup")}>CREATE ACCOUNT <ArrowUpRight size={15}/></button></>}
          <button className="mobile-toggle" aria-label="Toggle navigation" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>

      <section className="hero-shell" id="top">
        <div className="hero-copy">
          <div className="live-pill"><span className="live-dot"/> THE NEXT-GEN COMPETITIVE PLATFORM <span className="pill-divider"/> V1.0</div>
          <h1>ENTER THE<br/><span>UNKNOWN.</span></h1>
          <p className="hero-subtitle">A new home for competitive players. Build your team, find your rivals and make every match mean something.</p>
          <div className="hero-buttons">
            <button className="aurora-primary" onClick={() => user ? scrollTo("formats") : openAuth("signup")}>{user ? "EXPLORE THE ARENA" : "CREATE YOUR PLAYER"} <ArrowRight size={17}/></button>
            <button className="aurora-ghost" onClick={() => user ? scrollTo("formats") : openAuth("signin")}>I ALREADY HAVE AN ACCOUNT</button>
          </div>
          <div className="hero-trust"><span><ShieldCheck size={15}/> FAIR PLAY FIRST</span><span><Zap size={15}/> SKILL OVER EVERYTHING</span><span><Globe2 size={15}/> BUILT FOR PLAYERS</span></div>
        </div>
        <div className="hero-visual">
          <div className="orbital orbital-one"/><div className="orbital orbital-two"/><div className="orbital orbital-three"/>
          <div className="core-aura"/>
          <div className="hero-emblem"><img src="/counterflame-logo.svg" alt="Counter Flame emblem"/></div>
          <div className="orbit-tag tag-top"><Sparkles size={13}/> THE ARENA</div>
          <div className="orbit-tag tag-bottom"><span/> COMPETITIVE DIVISION / 001</div>
          <div className="visual-cross cross-one">+</div><div className="visual-cross cross-two">+</div>
        </div>
        <div className="hero-index"><span>01</span><div/> A NEW ERA OF COMPETITION</div>
      </section>

      {user && <section className="player-welcome"><div className="welcome-icon"><Crown size={20}/></div><div><span>PLAYER SESSION ACTIVE</span><strong>WELCOME BACK, {playerName.toUpperCase()}</strong></div><button onClick={() => scrollTo("formats")}>GO TO ARENA <ArrowRight size={15}/></button></section>}

      <section className="stats-strip">
        <div><span className="strip-label">THE PLATFORM</span><strong>BUILT FOR <i>COMPETITION</i></strong></div>
        <div><span className="strip-label">MATCH FORMATS</span><strong>01 <small>—</small> 05</strong></div>
        <div><span className="strip-label">OUR PRIORITY</span><strong>FAIR <i>PLAY</i></strong></div>
        <div><span className="strip-label">YOUR NEXT STEP</span><strong>JOIN <i>THE ARENA</i></strong></div>
      </section>

      <section className="formats-section" id="formats">
        <div className="section-heading"><div><span className="eyebrow">01 / CHOOSE YOUR FORMAT</span><h2>FIND YOUR<br/><i>FIGHT.</i></h2></div><p>Every player has a style.<br/>Find the format that fits yours.</p></div>
        <div className="format-grid">{modes.map(({size,title,copy,icon:Icon},index)=><button key={size} className={selectedMode===size?"format-card format-active":"format-card"} onClick={()=>setSelectedMode(size)}><div className="format-card-top"><span>0{index+1} / FORMAT</span><Icon size={20}/></div><strong>{size}</strong><span className="format-title">{title}</span><p>{copy}</p><div className="format-card-bottom"><span>{selectedMode===size?"SELECTED":"SELECT FORMAT"}</span><ArrowUpRight size={16}/></div></button>)}</div>
        <div className="format-footnote"><span><i/> SELECTED: {selectedMode}</span><span>MATCHMAKING SERVICE IS BEING PREPARED</span></div>
      </section>

      <section className="manifesto" id="standard"><div className="manifesto-art"><div className="manifesto-ring"/><img src="/counterflame-logo.svg" alt="Counter Flame emblem"/><span>CF / EST. 2026</span></div><div className="manifesto-copy"><span className="eyebrow">02 / THE COUNTER FLAME STANDARD</span><h2>PLAY WITH<br/><i>PURPOSE.</i></h2><p>We believe competition should be earned, not handed out. Counter Flame is being built around fair matches, player progression and a community that respects the game.</p><div className="principle-list"><div><ShieldCheck/><span><b>FAIR BY DESIGN</b><small>Respect the match. Respect the player.</small></span></div><div><Trophy/><span><b>PROGRESS THAT MATTERS</b><small>Build your record one result at a time.</small></span></div><div><Users/><span><b>BETTER TOGETHER</b><small>Bring your squad. Find your people.</small></span></div></div></div></section>

      <section className="join-panel"><div className="join-orb"/><span className="eyebrow">03 / YOUR STORY STARTS HERE</span><h2>MAKE YOUR<br/><i>NAME KNOWN.</i></h2><p>Create your player identity and get ready for the arena.</p><button className="aurora-primary" onClick={() => user ? scrollTo("formats") : openAuth("signup")}>{user ? "EXPLORE FORMATS" : "CREATE FREE ACCOUNT"} <ArrowRight size={17}/></button><div className="join-watermark">CF</div></section>

      <section className="faq-section" id="faq"><div><span className="eyebrow">04 / GOOD TO KNOW</span><h2>QUESTIONS?<br/><i>ANSWERS.</i></h2></div><div className="faq-list"><details><summary>How do I create an account?<ChevronDown size={17}/></summary><p>Tap CREATE ACCOUNT at the top of the page, enter your player name, email and password, then confirm your email from your inbox.</p></details><details><summary>Can I play ranked matches right now?<ChevronDown size={17}/></summary><p>Matchmaking and ranked services are still being prepared. We will enable them when the systems are ready.</p></details><details><summary>Is my player name the same as my email?<ChevronDown size={17}/></summary><p>No. Your player name is the public identity you choose during registration. Your email is used for account access and confirmation.</p></details></div></section>

      <footer className="footer"><a className="brand" href="#top"><span className="brand-symbol"><img src="/counterflame-logo.svg" alt=""/></span><span className="brand-type">COUNTER<span>FLAME</span><small>THE COMPETITIVE ARENA</small></span></a><span>BUILT FOR THE COMPETITIVE SPIRIT.</span><span>© 2026 COUNTER FLAME</span></footer>

      {authOpen && <div className="auth-backdrop" role="presentation" onMouseDown={(event) => {if(event.target===event.currentTarget)setAuthOpen(false);}}><section className="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="auth-close" onClick={() => setAuthOpen(false)} aria-label="Close"><X size={19}/></button><div className="auth-brand"><img src="/counterflame-logo.svg" alt=""/><span>COUNTER FLAME</span></div><div className="auth-eyebrow"><span/> PLAYER ACCESS / SECURE GATE</div><h2 id="auth-title">{authMode==="signup"?"CREATE YOUR":"WELCOME BACK,"}<br/><i>{authMode==="signup"?"PLAYER IDENTITY.":"PLAYER."}</i></h2><p className="auth-intro">{authMode==="signup"?"Join the arena. Your player identity starts here.":"Sign in and return to your competitive journey."}</p><div className="auth-tabs"><button className={authMode==="signup"?"tab-active":""} onClick={()=>{setAuthMode("signup");setMessage("");}}>CREATE ACCOUNT</button><button className={authMode==="signin"?"tab-active":""} onClick={()=>{setAuthMode("signin");setMessage("");}}>LOG IN</button></div><form onSubmit={submitAuth} className="auth-form">{authMode==="signup"&&<label>PLAYER NAME<input autoComplete="nickname" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Choose your player name" minLength={3} maxLength={20} required/></label>}<label>EMAIL ADDRESS<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label><label>PASSWORD<div className="password-wrap"><input type={showPassword?"text":"password"} autoComplete={authMode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>{message&&<div className={messageType==="success"?"auth-message auth-success":"auth-message"}>{messageType==="success"&&<CheckCircle2 size={16}/>}<span>{message}</span></div>}<button className="auth-submit" type="submit" disabled={busy}>{busy?"PLEASE WAIT...":authMode==="signup"?"CREATE MY ACCOUNT":"LOG IN TO COUNTER FLAME"} <ArrowRight size={17}/></button></form><div className="auth-safe"><ShieldCheck size={14}/> Your password is securely handled by Supabase Auth. Never share it with anyone.</div><div className="auth-switch">{authMode==="signup"?"Already registered?":"New to Counter Flame?"} <button onClick={()=>{setAuthMode(authMode==="signup"?"signin":"signup");setMessage("");}}>{authMode==="signup"?"LOG IN":"CREATE ACCOUNT"}</button></div></section></div>}
    </main>
  );
}
