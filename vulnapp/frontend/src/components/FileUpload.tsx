import { useState, useRef } from "react";
import { API, Card, Input, Btn, Output, VulnBadge } from "./ui";

export default function FileUpload() {
  const [file,        setFile]        = useState<File | null>(null);
  const [filename,    setFilename]     = useState("");
  const [result,      setResult]       = useState<any>(null);
  const [error,       setError]        = useState("");
  const [loading,     setLoading]      = useState(false);
  const [uploads,     setUploads]      = useState<any[]>([]);
  const [listLoading, setListLoading]  = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) setFilename(f.name);
  }

  async function upload() {
    if (!file) return;
    setLoading(true); setError(""); setResult(null);
    const form = new FormData();
    // Use the (potentially modified) filename for path traversal demo
    const blob = new Blob([await file.arrayBuffer()], { type: file.type });
    form.append("file", blob, filename);
    try {
      const res  = await fetch(`${API}/upload`, { method:"POST", body: form });
      const data = await res.json();
      setResult(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function listFiles() {
    setListLoading(true);
    try {
      const res  = await fetch(`${API}/uploads`);
      const data = await res.json();
      setUploads(data.files || []);
    } catch {}
    finally { setListLoading(false); }
  }

  return (
    <div>
      <div style={{ marginBottom:"1.5rem" }}>
        <h2 style={{ color:"#a78bfa", margin:0, fontSize:"1.1rem", fontWeight:800 }}>
          File Upload <VulnBadge type="upload" />
        </h2>
        <p style={{ color:"#64748b", fontSize:"0.78rem", marginTop:6 }}>
          No file type validation, no size limit, and the raw filename is used as the save path — enabling path traversal.
        </p>
      </div>

      <Card title="📤 Upload File — /api/upload" color="#a78bfa" hint="POST multipart/form-data">
        {/* Attack hints */}
        <div style={{ background:"rgba(248,113,113,0.07)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:8, padding:"10px 14px", marginBottom:"1rem" }}>
          <div style={{ fontSize:"0.65rem", fontWeight:700, color:"#f87171", marginBottom:6 }}>⚡ Attack Vectors:</div>
          <div style={{ fontSize:"0.72rem", color:"#fca5a5", lineHeight:1.7 }}>
            <div>• Upload <code style={{color:"#f87171"}}>shell.py</code>, <code style={{color:"#f87171"}}>malware.exe</code> — no type check</div>
            <div>• Set filename to <code style={{color:"#f87171"}}>../../backend/app.py</code> — overwrites source (path traversal)</div>
            <div>• Upload huge files — no size limit</div>
            <div>• Combine with IDOR to serve uploaded files to other users</div>
          </div>
        </div>

        {/* File picker */}
        <div style={{ marginBottom:"0.9rem" }}>
          <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.12em", color:"#a78bfa", textTransform:"uppercase", display:"block", marginBottom:5 }}>
            Choose File
          </label>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <input ref={inputRef} type="file" onChange={handleFile} style={{ display:"none" }} />
            <button onClick={() => inputRef.current?.click()} style={{ background:"rgba(167,139,250,0.1)", border:"1px solid rgba(167,139,250,0.3)", borderRadius:7, color:"#a78bfa", fontFamily:"inherit", fontSize:"0.78rem", padding:"8px 14px", cursor:"pointer" }}>
              Browse…
            </button>
            <span style={{ fontSize:"0.75rem", color: file ? "#e2e8f0" : "#475569" }}>
              {file ? `${file.name} (${(file.size/1024).toFixed(1)} KB)` : "No file chosen"}
            </span>
          </div>
        </div>

        {/* Editable filename for path traversal */}
        <div style={{ marginBottom:"0.9rem" }}>
          <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.12em", color:"#f87171", textTransform:"uppercase", display:"block", marginBottom:5 }}>
            Save As (filename — edit for path traversal)
          </label>
          <input
            value={filename}
            onChange={e => setFilename(e.target.value)}
            placeholder="../../backend/app.py"
            style={{ width:"100%", boxSizing:"border-box" as const, background:"rgba(0,0,0,0.4)", border:"1px solid rgba(248,113,113,0.3)", borderRadius:7, color:"#f87171", padding:"9px 12px", fontFamily:"monospace", fontSize:"0.82rem", outline:"none" }}
          />
          <div style={{ fontSize:"0.62rem", color:"#64748b", marginTop:4 }}>
            Backend saves to: <code style={{color:"#fbbf24"}}>uploads/{filename || "filename"}</code> (no sanitisation)
          </div>
        </div>

        <Btn onClick={upload} color="#7c3aed" disabled={loading || !file}>{loading ? "Uploading…" : "Upload File"}</Btn>
        <Output data={result} error={error} />
      </Card>

      <Card title="📂 Uploaded Files — /api/uploads" color="#6b7280">
        <Btn onClick={listFiles} color="#4b5563" disabled={listLoading}>{listLoading ? "Loading…" : "List Uploaded Files"}</Btn>
        {uploads.length > 0 && (
          <div style={{ marginTop:"1rem" }}>
            {uploads.map((u, i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"7px 10px", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:6, marginBottom:5 }}>
                <a href={`${API}/uploads/${u.filename}`} target="_blank" rel="noreferrer"
                  style={{ color:"#a78bfa", fontSize:"0.78rem", fontFamily:"monospace", textDecoration:"none" }}>
                  {u.filename}
                </a>
                <span style={{ fontSize:"0.68rem", color:"#475569" }}>{(u.size_bytes/1024).toFixed(1)} KB</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="📖 How it works" color="#475569">
        <pre style={{ background:"rgba(0,0,0,0.4)", border:"1px solid rgba(167,139,250,0.2)", borderRadius:6, padding:"10px 14px", color:"#a78bfa", fontSize:"0.72rem", margin:0 }}>
{`f = request.files["file"]
# INTENTIONALLY VULNERABLE – uses raw filename, no sanitisation
save_path = os.path.join(UPLOAD_DIR, f.filename)
f.save(save_path)  # ← path traversal if filename = "../../app.py"`}
        </pre>
      </Card>
    </div>
  );
}
