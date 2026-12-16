"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, Bell, ChevronDown, CircleHelp,
  Crosshair, Flame, Gamepad2, Gauge, Globe2, Home, LogOut, Menu,
  MessageSquare, Plus, Search, Settings, ShieldCheck, Swords, Target,
  Trophy, Upload, Users, X, Zap, Copy, LockKeyhole, Crown, ChartNoAxesCombined
} from "lucide-react";

type Props = { playerName: string; email?: string; onSignOut: () => void };

const formats = [
  { id: "1V1", name: "DUEL", note: "Pure individual skill", icon: Crosshair },
  { id: "2V2", name: "DUO", note: "Two players. One plan.", icon: Users },
  { id: "3V3", name: "TRIO", note: "Fast tactical rounds", icon: Swords },
  { id: "4V4", name: "SQUAD", note: "Team coordination", icon: ShieldCheck },
  { id: "5V5", name: "FULL TEAM", note: "The complete challenge", icon: Trophy },
];

const copy = {
  en: {
    overview: "Overview", matchmaking: "Matchmaking", leaderboard: "Leaderboard", career: "Career",
    matchCode: "Match code", verification: "Verification", settings: "Settings", help: "Help & support",
    welcome: "WELCOME TO THE ARENA", subtitle: "Your competitive journey starts here.",
    queue: "FIND A MATCH", select: "SELECT YOUR FORMAT", queueNote: "Queue services are being connected. No simulated players or fake queue counts.",
    rank: "CURRENT ELO", wins: "WINS", losses: "LOSSES", winrate: "WIN RATE",
    quick: "QUICK ACCESS", codeTitle: "JOIN WITH A MATCH CODE", codeHint: "Enter the 6-digit code shared by your room host.",
    join: "JOIN ROOM", coming: "SERVICE NOT CONNECTED", recent: "RECENT ACTIVITY", empty: "Your match history will appear here after verified matches.",
    noRank: "Ranked stats appear after the ranking service is connected.", verifyTitle: "MATCH VERIFICATION DESK",
    verifyText: "Submit match evidence when the verification service is enabled. Uploaded files stay on this device until a secure upload flow is connected.",
    upload: "CHOOSE EVIDENCE", noFile: "No file selected", profile: "PLAYER PROFILE", signout: "SIGN OUT",
    language: "LANGUAGE", english: "English", turkish: "Türkçe", search: "Search the arena…", online: "ACCOUNT CONNECTED",
  },
  tr: {
    overview: "Genel Bakış", matchmaking: "Eşleştirme", leaderboard: "Sıralama", career: "Kariyer",
    matchCode: "Maç kodu", verification: "Maç doğrulama", settings: "Ayarlar", help: "Yardım ve destek",
    welcome: "ARENAYA HOŞ GELDİN", subtitle: "Rekabet yolculuğun burada başlıyor.",
    queue: "MAÇ BUL", select: "MODUNU SEÇ", queueNote: "Eşleştirme servisi bağlanıyor. Sahte oyuncu veya sıra sayısı gösterilmez.",
    rank: "MEVCUT ELO", wins: "GALİBİYET", losses: "MAĞLUBİYET", winrate: "KAZANMA ORANI",
    quick: "HIZLI ERİŞİM", codeTitle: "MAÇ KODUYLA KATIL", codeHint: "Oda sahibinin paylaştığı 6 haneli kodu gir.",
    join: "ODAYA KATIL", coming: "SERVİS BAĞLI DEĞİL", recent: "SON AKTİVİTE", empty: "Doğrulanmış maçlarından sonra geçmişin burada görünecek.",
    noRank: "Sıralama servisi bağlandığında dereceli istatistiklerin burada görünecek.", verifyTitle: "MAÇ DOĞRULAMA MERKEZİ",
    verifyText: "Doğrulama servisi açıldığında maç kanıtı gönderebilirsin. Güvenli yükleme sistemi bağlanana kadar seçtiğin dosya yalnızca bu cihazda kalır.",
    upload: "KANIT DOSYASI SEÇ", noFile: "Dosya seçilmedi", profile: "OYUNCU PROFİLİ", signout: "ÇIKIŞ YAP",
    language: "DİL", english: "English", turkish: "Türkçe", search: "Arenada ara…", online: "HESAP BAĞLI",
  },
};

export default function PlayerDashboard({ playerName, email, onSignOut }: Props) {
  const [section, setSection] = useState("overview");
  const [format, setFormat] = useState("5V5");
  const [language, setLanguage] = useState<"en" | "tr">("en");
  const [code, setCode] = useState("");
  const [fileName, setFileName] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const t = copy[language];
  const initial = useMemo(() => playerName.slice(0, 1).toUpperCase(), [playerName]);

  const nav = [
    { id: "overview", label: t.overview, icon: Home },
    { id: "matchmaking", label: t.matchmaking, icon: Crosshair },
    { id: "leaderboard", label: t.leaderboard, icon: Trophy },
    { id: "career", label: t.career, icon: ChartNoAxesCombined },
    { id: "matchCode", label: t.matchCode, icon: LockKeyhole },
    { id: "verification", label: t.verification, icon: ShieldCheck },
  ];
  const go = (id: string) => { setSection(id); setMobileMenu(false); setNotice(""); };

  return (
    <main className="cf-dashboard">
      <div className="cf-dash-atmo" aria-hidden="true"><i/><i/><i/></div>
      <aside className={mobileMenu ? "cf-sidebar cf-sidebar-open" : "cf-sidebar"}>
        <a className="cf-dash-brand" href="#" onClick={e => { e.preventDefault(); go("overview"); }}>
          <span className="cf-dash-logo"><img src="/counterflame-logo.svg" alt=""/></span>
          <span>COUNTER<span>FLAME</span><small>COMPETITIVE NETWORK</small></span>
        </a>
        <div className="cf-sidebar-label">COMPETITIVE HUB</div>
        <nav className="cf-side-nav">
          {nav.map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? "active" : ""} onClick={() => go(id)}><Icon size={17}/><span>{label}</span>{id === "matchmaking" && <i className="cf-nav-new">LIVE SOON</i>}</button>)}
        </nav>
        <div className="cf-sidebar-spacer"/>
        <div className="cf-side-promo"><div><Flame size={18}/><span>THE NEXT ROUND<br/><b>STARTS WITH YOU.</b></span></div><small>Build your record. Earn your rank.</small></div>
        <button className={"cf-side-link " + (section === "settings" ? "active" : "")} onClick={() => go("settings")}><Settings size={17}/>{t.settings}</button>
        <button className="cf-side-link" onClick={() => setNotice("Support centre is being prepared.")}><CircleHelp size={17}/>{t.help}</button>
        <div className="cf-sidebar-user"><div className="cf-avatar">{initial}</div><div><b>{playerName}</b><small>{t.online}</small></div><button onClick={onSignOut} aria-label={t.signout}><LogOut size={16}/></button></div>
      </aside>

      {mobileMenu && <button className="cf-mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)}/>}
      <section className="cf-dash-main">
        <header className="cf-dash-topbar">
          <button className="cf-mobile-menu" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="cf-breadcrumb"><span>COUNTER FLAME</span><b>/</b>{nav.find(n => n.id === section)?.label || (section === "settings" ? t.settings : t.profile)}</div>
          <div className="cf-top-actions">
            <label className="cf-search"><Search size={15}/><input placeholder={t.search}/><kbd>⌘ K</kbd></label>
            <button className="cf-icon-btn" aria-label="Notifications" onClick={() => setNotice("You are all caught up. No new notifications.")}><Bell size={17}/></button>
            <button className="cf-language" onClick={() => setLanguage(language === "en" ? "tr" : "en")}><Globe2 size={15}/>{language === "en" ? "EN" : "TR"}<ChevronDown size={13}/></button>
            <button className="cf-top-avatar" onClick={() => go("settings")}>{initial}</button>
          </div>
        </header>

        <div className="cf-dash-content">
          {notice && <div className="cf-notice"><Activity size={15}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
          {section === "overview" && <>
            <div className="cf-welcome-row"><div><div className="cf-eyebrow"><i/> {t.welcome}</div><h1>Welcome back, <em>{playerName}</em></h1><p>{t.subtitle}</p></div><div className="cf-season-chip"><Crown size={15}/> SEASON 01 <span>FOUNDATION</span></div></div>
            <section className="cf-hero-panel">
              <div className="cf-hero-copy"><span className="cf-panel-kicker"><Flame size={14}/> THE COMPETITIVE FRONTIER</span><h2>YOUR GAME.<br/><em>YOUR LEGACY.</em></h2><p>Step into the arena. Choose your format and get ready for the next challenge.</p><button onClick={() => go("matchmaking")}>EXPLORE MATCHMAKING <ArrowRight size={16}/></button></div>
              <div className="cf-hero-art"><div className="cf-art-ring r1"/><div className="cf-art-ring r2"/><div className="cf-art-ring r3"/><div className="cf-art-core"><img src="/counterflame-logo.svg" alt="Counter Flame"/></div><span className="cf-art-coordinate">CF / DIVISION 001</span></div>
              <div className="cf-hero-index">01 <span>—</span> THE ARENA</div>
            </section>
            <div className="cf-stat-grid">
              {[{label:t.rank,value:"—",sub:"NOT CONNECTED",icon:Gauge},{label:t.wins,value:"—",sub:"NO VERIFIED MATCHES",icon:Trophy},{label:t.losses,value:"—",sub:"NO VERIFIED MATCHES",icon:Activity},{label:t.winrate,value:"—",sub:"AWAITING MATCH DATA",icon:Target}].map(({label,value,sub,icon:Icon})=><article className="cf-stat-card" key={label}><div><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{sub}</small></article>)}
            </div>
            <div className="cf-content-grid">
              <section className="cf-panel cf-format-panel"><div className="cf-panel-heading"><div><span>01 / PLAY YOUR WAY</span><h3>{t.select}</h3></div><span className="cf-coming-tag">5 FORMATS</span></div><div className="cf-format-list">{formats.map(({id,name,note,icon:Icon})=><button key={id} onClick={() => {setFormat(id);go("matchmaking");}}><span className="cf-format-icon"><Icon size={17}/></span><b>{id}</b><span>{name}<small>{note}</small></span><ArrowRight size={15}/></button>)}</div><p className="cf-panel-footnote"><i/>{t.queueNote}</p></section>
              <section className="cf-panel cf-code-panel"><div className="cf-panel-heading"><div><span>02 / PRIVATE LOBBY</span><h3>{t.codeTitle}</h3></div><LockKeyhole size={18}/></div><p>{t.codeHint}</p><div className="cf-code-entry"><input aria-label="Six digit match code" inputMode="numeric" maxLength={6} placeholder="0 0 0 0 0 0" value={code} onChange={e => setCode(e.target.value.replace(/\D/g,"").slice(0,6))}/><button disabled={code.length !== 6} onClick={() => setNotice(t.coming)}>{t.join} <ArrowRight size={14}/></button></div><div className="cf-code-status"><span><i/>{t.coming}</span><small>6-DIGIT ROOM ACCESS</small></div></section>
            </div>
            <section className="cf-panel cf-activity-panel"><div className="cf-panel-heading"><div><span>03 / YOUR JOURNEY</span><h3>{t.recent}</h3></div><button onClick={() => go("career")}>VIEW CAREER <ArrowRight size={14}/></button></div><div className="cf-empty-state"><div><Activity size={22}/></div><b>NO MATCH HISTORY YET</b><p>{t.empty}</p></div></section>
          </>}

          {section === "matchmaking" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> COMPETITIVE QUEUE</span><h1>{t.matchmaking}</h1><p>{t.queueNote}</p></div><section className="cf-queue-stage"><div className="cf-queue-orbit"><div/><div/><div/><img src="/counterflame-logo.svg" alt=""/></div><span className="cf-coming-tag">QUEUE ENGINE NOT CONNECTED</span><h2>THE NEXT MATCH<br/><em>IS AHEAD.</em></h2><p>Choose your preferred format below. Matchmaking will activate when the server-side queue and game integration are ready.</p><div className="cf-format-pills">{formats.map(f=><button className={format===f.id?"selected":""} key={f.id} onClick={()=>setFormat(f.id)}>{f.id}</button>)}</div><button className="cf-disabled-queue" onClick={() => setNotice("Matchmaking is not active yet. Your selected format has been saved for this session.")}><Zap size={16}/> {t.queue} <span>COMING SOON</span></button></section></>}

          {section === "leaderboard" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> THE RANKED LADDER</span><h1>{t.leaderboard}</h1><p>Verified competitive results only. No placeholder rankings or fabricated player records.</p></div><section className="cf-panel cf-empty-large"><Trophy size={32}/><h2>THE LADDER IS BEING BUILT.</h2><p>Rankings will appear when verified match results and the Elo service are connected.</p><span className="cf-coming-tag">RANKING SERVICE PENDING</span></section></>}

          {section === "career" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> PLAYER PROGRESSION</span><h1>{t.career}</h1><p>{t.noRank}</p></div><section className="cf-career-card"><div className="cf-career-avatar">{initial}</div><div><span>PLAYER IDENTITY</span><h2>{playerName}</h2><small>{email || "Counter Flame competitor"}</small></div><span className="cf-dev-badge">PLAYER</span></section><div className="cf-stat-grid cf-career-stats">{[t.rank,t.wins,t.losses,t.winrate].map(label=><article className="cf-stat-card" key={label}><span>{label}</span><strong>—</strong><small>NO VERIFIED DATA</small></article>)}</div><section className="cf-panel cf-empty-large"><ChartNoAxesCombined size={30}/><h2>YOUR STORY STARTS HERE.</h2><p>Verified matches will build your competitive history, Elo rating and career milestones.</p></section></>}

          {section === "matchCode" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> PRIVATE MATCH ACCESS</span><h1>{t.matchCode}</h1><p>{t.codeHint}</p></div><section className="cf-panel cf-code-large"><div className="cf-code-emblem"><LockKeyhole size={25}/></div><h2>{t.codeTitle}</h2><p>Enter the room code supplied by your match host.</p><input aria-label="Six digit match code" inputMode="numeric" maxLength={6} placeholder="000000" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))}/><button disabled={code.length!==6} onClick={()=>setNotice(t.coming)}>{t.join} <ArrowRight size={15}/></button><small>{t.coming} — ROOM SERVICE PENDING</small></section></>}

          {section === "verification" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> FAIR PLAY SYSTEM</span><h1>{t.verification}</h1><p>Evidence and result review workspace.</p></div><section className="cf-panel cf-verify-panel"><div className="cf-verify-icon"><ShieldCheck size={25}/></div><h2>{t.verifyTitle}</h2><p>{t.verifyText}</p><label className="cf-upload-box"><Upload size={21}/><b>{t.upload}</b><small>{fileName || t.noFile}</small><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFileName(e.target.files?.[0]?.name || "")}/></label><span className="cf-coming-tag">SECURE UPLOAD & AI REVIEW PENDING</span></section></>}

          {section === "settings" && <><div className="cf-page-heading"><span className="cf-eyebrow"><i/> ACCOUNT PREFERENCES</span><h1>{t.settings}</h1><p>Manage your player account and interface preferences.</p></div><section className="cf-panel cf-settings-panel"><div className="cf-settings-row"><div><b>{t.profile}</b><small>{playerName} · {email || "Email unavailable"}</small></div><div className="cf-avatar">{initial}</div></div><div className="cf-settings-row"><div><b>{t.language}</b><small>Choose your interface language</small></div><button className="cf-setting-action" onClick={()=>setLanguage(language==="en"?"tr":"en")}>{language==="en"?t.english:t.turkish} <Globe2 size={15}/></button></div><div className="cf-settings-row"><div><b>Security</b><small>Authentication is managed by Supabase Auth.</small></div><LockKeyhole size={18}/></div><div className="cf-settings-row"><div><b>Session</b><small>Sign out of your Counter Flame account.</small></div><button className="cf-signout-btn" onClick={onSignOut}><LogOut size={15}/>{t.signout}</button></div></section></>}
        </div>
        <footer className="cf-dash-footer"><span>COUNTER FLAME <b>·</b> COMPETITIVE NETWORK</span><span>BUILT FOR THE COMPETITIVE SPIRIT.</span></footer>
      </section>
    </main>
  );
}
