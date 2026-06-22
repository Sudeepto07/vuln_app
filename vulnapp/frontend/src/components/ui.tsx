import React from "react";

export const API = "http://localhost:5000/api";

export function Card({ title, color = "#a78bfa", hint, children }: {
  title: string; color?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${color}33`, borderRadius:12, overflow:"hidden", marginBottom:"1.5rem" }}>
      <div style={{ background:`${color}15`, borderBottom:`1px solid ${color}22`, padding:"0.85rem 1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontWeight:700, fontSize:"0.9rem", color }}>{title}</span>
        {hint && <span style={{ fontSize:"0.65rem", color:"rgba(255,255,255,0.3)" }}>{hint}</span>}
      </div>
      <div style={{ padding:"1.25rem" }}>{children}</div>
    </div>
  );
}

export function Input({ label, value, onChange, placeholder, type = "text", mono = false }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; mono?: boolean;
}) {
  return (
    <div style={{ marginBottom:"0.9rem" }}>
      <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.12em", color:"#a78bfa", textTransform:"uppercase", display:"block", marginBottom:5 }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width:"100%", boxSizing:"border-box" as const,
          background:"rgba(0,0,0,0.4)", border:"1px solid rgba(167,139,250,0.25)",
          borderRadius:7, color:"#e2e8f0", padding:"9px 12px",
          fontFamily: mono ? "monospace" : "inherit",
          fontSize: mono ? "0.82rem" : "0.82rem",
          outline:"none",
        }}
      />
    </div>
  );
}

export function Btn({ children, onClick, color = "#7b2fff", disabled = false }: {
  children: React.ReactNode; onClick: () => void; color?: string; disabled?: boolean;
}) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? "rgba(255,255,255,0.05)" : `linear-gradient(135deg,${color},${color}cc)`,
      border:"none", borderRadius:8, color: disabled ? "#475569" : "#fff",
      fontFamily:"inherit", fontWeight:700, fontSize:"0.82rem",
      padding:"9px 20px", cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: disabled ? "none" : `0 4px 14px ${color}44`,
    }}>
      {children}
    </button>
  );
}

export function Output({ data, error }: { data?: any; error?: string }) {
  if (!data && !error) return null;
  return (
    <div style={{ marginTop:"1rem", borderRadius:8, overflow:"hidden" }}>
      {error && (
        <div style={{ background:"rgba(248,113,113,0.1)", border:"1px solid rgba(248,113,113,0.3)", borderRadius:8, padding:"10px 14px", color:"#f87171", fontSize:"0.78rem" }}>
          ⚠ {error}
        </div>
      )}
      {data && (
        <pre style={{
          margin:0, padding:"12px 14px", fontSize:"0.72rem", lineHeight:1.65,
          color:"#94a3b8", background:"rgba(0,0,0,0.45)", borderRadius:8,
          border:"1px solid rgba(255,255,255,0.06)",
          overflowX:"auto", whiteSpace:"pre-wrap", wordBreak:"break-word",
          maxHeight:320, overflowY:"auto", scrollbarWidth:"none" as any,
        }}>
          {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

export function PayloadChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      background:"rgba(248,113,113,0.08)", color:"#f87171",
      border:"1px solid rgba(248,113,113,0.25)", borderRadius:4,
      padding:"3px 10px", fontSize:"0.67rem", fontFamily:"monospace",
      cursor:"pointer", marginRight:6, marginBottom:6,
    }}>
      {label}
    </button>
  );
}

export function VulnBadge({ type }: { type: string }) {
  const map: Record<string,{color:string,label:string}> = {
    sqli:   { color:"#f87171", label:"SQLi" },
    cmdi:   { color:"#fbbf24", label:"CMDi" },
    upload: { color:"#a78bfa", label:"Unrestricted Upload" },
    idor:   { color:"#4ade80", label:"IDOR" },
    auth:   { color:"#f472b6", label:"Auth Bypass" },
  };
  const v = map[type] || { color:"#94a3b8", label:type };
  return (
    <span style={{ fontSize:"0.62rem", fontWeight:700, background:`${v.color}18`, color:v.color, border:`1px solid ${v.color}44`, borderRadius:4, padding:"2px 8px", marginLeft:6 }}>
      {v.label}
    </span>
  );
}
