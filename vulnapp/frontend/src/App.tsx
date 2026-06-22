import { useState } from "react";
import SqlInjection from "./components/SqlInjection";
import CommandInjection from "./components/CommandInjection";
import FileUpload from "./components/FileUpload";
import LoginBypass from "./components/LoginBypass";
import IDOR from "./components/IDOR";

const TABS = [
  { id: "sql",     label: "💉 SQL Injection",      color: "#f87171" },
  { id: "cmd",     label: "💻 Command Injection",   color: "#fbbf24" },
  { id: "upload",  label: "📁 File Upload",          color: "#a78bfa" },
  { id: "login",   label: "🔑 Login Bypass",         color: "#f472b6" },
  { id: "idor",    label: "👤 IDOR",                 color: "#4ade80" },
];

export default function App() {
  const [tab, setTab] = useState("sql");

  return (
    <div style={{ minHeight:"100vh", background:"#0a0614", color:"#e2e8f0", fontFamily:"'Inter',system-ui,sans-serif" }}>

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#1a0e38,#0f0520)", borderBottom:"1px solid rgba(248,113,113,0.3)", padding:"0 2rem" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", padding:"1rem 0", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:"1.5rem" }}>☠️</span>
              <span style={{ fontSize:"1.3rem", fontWeight:800, color:"#f87171", letterSpacing:"-0.02em" }}>VulnApp</span>
              <span style={{ fontSize:"0.65rem", background:"rgba(248,113,113,0.15)", color:"#f87171", border:"1px solid rgba(248,113,113,0.4)", borderRadius:4, padding:"2px 8px", fontWeight:700 }}>INTENTIONALLY VULNERABLE</span>
            </div>
            <div style={{ fontSize:"0.72rem", color:"#64748b", marginTop:3 }}>
              Vulnerable demo app for SAST · DAST · Network scan testing
            </div>
          </div>
          <div style={{ fontSize:"0.7rem", color:"rgba(248,113,113,0.7)", background:"rgba(248,113,113,0.06)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:8, padding:"6px 12px", textAlign:"center" as const }}>
            ⚠️ FOR SECURITY TESTING ONLY<br/>
            <span style={{ color:"#475569" }}>Do not expose to internet</span>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div style={{ background:"rgba(255,255,255,0.02)", borderBottom:"1px solid rgba(255,255,255,0.06)", padding:"0 2rem" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"flex", gap:4 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab === t.id ? `${t.color}18` : "transparent",
              color:      tab === t.id ? t.color : "#64748b",
              border:     "none",
              borderBottom: tab === t.id ? `2px solid ${t.color}` : "2px solid transparent",
              padding:    "0.75rem 1.1rem",
              fontSize:   "0.8rem",
              fontWeight: tab === t.id ? 700 : 500,
              cursor:     "pointer",
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth:1100, margin:"0 auto", padding:"2rem" }}>
        {tab === "sql"    && <SqlInjection />}
        {tab === "cmd"    && <CommandInjection />}
        {tab === "upload" && <FileUpload />}
        {tab === "login"  && <LoginBypass />}
        {tab === "idor"   && <IDOR />}
      </div>
    </div>
  );
}
