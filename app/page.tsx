"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, Crosshair, Flame, Gamepad2, Menu, ShieldCheck, Swords, Trophy, Users, X, Zap } from "lucide-react";

const modes = [
  { size: "1v1", label: "DUEL", detail: "One player. One opponent.", icon: Crosshair },
  { size: "2v2", label: "DUO", detail: "Find your perfect partner.", icon: Users },
  { size: "3v3", label: "TRIO", detail: "Build a coordinated squad.", icon: Swords },
  { size: "4v4", label: "SQUAD", detail: "Tactical team competition.", icon: ShieldCheck },
  { size: "5v5", label: "FULL TEAM", detail: "The complete competitive format.", icon: Trophy },
];

export default function Home() {
  const [announcement, setAnnouncement] = useState(false);
  const [announcementReady, setAnnouncementReady] = useState(false);

  useEffect(() => {
    const accepted = window.localStorage.getItem("cf-announcement-accepted") === "true";
    setAnnouncement(!accepted);
    setAnnouncementReady(true);
  }, []);

  const dismissAnnouncement = () => {
    window.localStorage.setItem("cf-announcement-accepted", "true");
    setAnnouncement(false);
  };
  const [menu, setMenu] = useState(false);
  const [selected, setSelected] = useState("5v5");
  const [notice, setNotice] = useState("");

  const goTo = (id: string) => {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="cf-app">
      {announcementReady && announcement && (
        <div className="announcement-screen" role="dialog" aria-modal="true" aria-labelledby="announcement-title">
          <div className="announcement-card">
            <div className="announcement-topline"><span>CF / OFFICIAL ANNOUNCEMENT</span><span>NO. 001 — 2026</span></div>
            <div className="announcement-logo"><img src="/counterflame-logo.svg" alt="Counter Flame CF logo" /></div>
            <div className="announcement-label"><i /> THE NEXT CHAPTER STARTS NOW</div>
            <h1 id="announcement-title">WELCOME TO<br/><em>COUNTER FLAME.</em></h1>
            <p className="announcement-lead">A new competitive arena is taking shape.</p>
            <p className="announcement-body">Counter Flame is building a competitive home for players who value skill, fair competition and respect. Find your rivals, build your squad and let every result speak for itself.</p>
            <div className="announcement-rule"><span>01 / RESPECT EVERY PLAYER</span><span>02 / PLAY FAIR</span><span>03 / EARN YOUR PLACE</span></div>
            <div className="announcement-note">PLATFORM UPDATE — Matchmaking, player accounts and rankings are being prepared. Features will go live only when their systems are ready.</div>
            <div className="announcement-actions">
              <button className="accept-button" onClick={dismissAnnouncement}>I UNDERSTAND <ArrowUpRight size={16}/></button>
              <button className="continue-button" onClick={dismissAnnouncement}>ENTER THE ARENA <ChevronRight size={16}/></button>
            </div>
            <div className="announcement-footer"><span>COUNTER FLAME / COMPETITIVE PLATFORM</span><span>BUILT FOR THE COMPETITIVE SPIRIT.</span></div>
          </div>
        </div>
      )}

      <header className="site-header">
        <a className="wordmark" href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({top:0,behavior:"smooth"}); }}>
          <img className="brand-icon" src="/counterflame-logo.svg" alt="" /><span>COUNTER <b>FLAME</b><small>COMPETITIVE PLATFORM</small></span>
        </a>
        <nav className={menu ? "main-nav nav-open" : "main-nav"}>
          <button onClick={() => goTo("arena")}>ARENA</button><button onClick={() => goTo("modes")}>GAME MODES</button><button onClick={() => goTo("principles")}>OUR STANDARD</button>
        </nav>
        <div className="header-actions"><span className="server-state"><i/> PLATFORM / PREPARING</span><button className="header-cta" onClick={() => setNotice("Player accounts are being prepared. Registration will open in a future update.")}>PLAYER ACCESS <ArrowUpRight size={15}/></button><button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></div>
      </header>

      <section className="hero" id="arena">
        <div className="hero-grid" /><div className="hero-glow" />
        <div className="hero-copy"><div className="eyebrow"><i/> A NEW COMPETITIVE ERA <span>/ 001</span></div><h1>BUILT TO<br/><em>COMPETE.</em></h1><p className="hero-description">Your skill deserves a stage. Find your rivals, build your squad and earn your place in the Counter Flame arena.</p><div className="hero-actions"><button className="primary-button" onClick={() => goTo("modes")}>EXPLORE THE ARENA <ChevronRight size={17}/></button><button className="secondary-button" onClick={() => goTo("principles")}>OUR COMPETITIVE STANDARD</button></div><div className="hero-meta"><span><b>01</b> SKILL FIRST</span><span><b>02</b> FAIR PLAY</span><span><b>03</b> EVERY ROUND COUNTS</span></div></div>
        <div className="hero-art" aria-hidden="true"><div className="art-ring ring-1"/><div className="art-ring ring-2"/><div className="art-ring ring-3"/><img className="hero-logo" src="/counterflame-logo.svg" alt=""/><div className="art-side-label">COUNTER FLAME / COMPETITIVE DIVISION</div><div className="art-index">CF<span>001</span></div></div>
        <div className="hero-bottom"><span>EUROPE REGION <i/></span><span>THE ARENA IS YOURS</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="ticker"><div>COMPETE WITH PURPOSE <b>✦</b> PLAY WITH RESPECT <b>✦</b> EARN YOUR RANK <b>✦</b> BUILD YOUR LEGACY <b>✦</b> COMPETE WITH PURPOSE <b>✦</b> PLAY WITH RESPECT <b>✦</b></div></section>
      <section className="modes-section section-wrap" id="modes"><div className="section-top"><div><span className="section-kicker">01 / FIND YOUR FORMAT</span><h2>CHOOSE YOUR<br/><em>BATTLE.</em></h2></div><p>Different formats. One standard.<br/>Pick your lineup and prepare to compete.</p></div>
        <div className="mode-list">{modes.map(({size,label,detail,icon:Icon},index)=><button key={size} className={selected===size?"mode-row mode-selected":"mode-row"} onClick={()=>{setSelected(size);setNotice(size+" format selected. Matchmaking will be activated when the queue service is ready.");}}><span className="mode-ordinal">0{index+1}</span><span className="mode-icon"><Icon size={19}/></span><span className="mode-name">{size}<small>{label}</small></span><span className="mode-detail">{detail}</span><span className="mode-select">{selected===size?"SELECTED":"SELECT FORMAT"} <ArrowUpRight size={15}/></span></button>)}</div>
        <div className="mode-foot"><span>SELECTED FORMAT <b>{selected}</b></span><span>QUEUE SERVICE / IN DEVELOPMENT</span></div>
      </section>
      <section className="standard-section" id="principles"><div className="standard-inner"><div className="standard-mark"><img src="/counterflame-logo.svg" alt="Counter Flame emblem"/><span>CF / STANDARD 001</span></div><div className="standard-copy"><span className="section-kicker">02 / THE COUNTER FLAME STANDARD</span><h2>MORE THAN<br/><em>JUST A MATCH.</em></h2><p>Competition means nothing without integrity. We are building a platform around fair play, meaningful progression and a community that respects the game.</p><div className="standard-points"><span><ShieldCheck size={17}/> FAIR COMPETITION</span><span><Trophy size={17}/> EARNED PROGRESSION</span><span><Users size={17}/> STRONG COMMUNITY</span></div></div></div></section>
      <section className="final-cta"><div className="cta-glow"/><span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>MAKE YOUR<br/><em>MARK.</em></h2><p>The arena is taking shape. Be ready when the competition begins.</p><button className="primary-button" onClick={()=>setNotice("Player registration is the next development milestone.")}>GET READY <Zap size={16}/></button><div className="cta-watermark">CF</div></section>
      <footer className="site-footer"><a className="wordmark" href="#"><img className="brand-icon" src="/counterflame-logo.svg" alt=""/><span>COUNTER <b>FLAME</b><small>COMPETITIVE PLATFORM</small></span></a><span>BUILT FOR THE COMPETITIVE SPIRIT.</span><span>© 2026 COUNTER FLAME</span></footer>
      {notice&&<div className="notice-toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss">×</button></div>}
    </main>
  );
}
