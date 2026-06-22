import { useState } from "react";
import { API, Card, Btn, Output, VulnBadge } from "./ui";

export default function IDOR() {
  const [userId,  setUserId]  = useState(1);
  const [noteId,  setNoteId]  = useState(1);
  const [userRes, setUserRes] = useState<any>(null);
  const [noteRes, setNoteRes] = useState<any>(null);
  const [uErr,    setUErr]    = useState("");
  const [nErr,    setNErr]    = useState("");
  const [uLoad,   setULoad]   = useState(false);
  const [nLoad,   setNLoad]   = useState(false);

  async function fetchUser() {
    setULoad(true); setUErr(""); setUserRes(null);
    try {
      const res  = await fetch(`${API}/users/${userId}`);
      const data = await res.json();
      setUserRes(data);
    } catch (e: any) { setUErr(e.message); }
    finally { setULoad(false); }
  }

  async function fetchNote() {
    setNLoad(true); setNErr(""); setNoteRes(null);
    try {
      const res  = await fetch(`${API}/notes/${noteId}`);
      const data = await res.json();
      setNoteRes(data);
    } catch (e: any) { setNErr(e.message); }
    finally { setNLoad(false); }
  }

  const idBtn = (id: number, setter: (n: number) => void) => (
    <button key={id} onClick={() => setter(id)} style={{ background:"rgba(74,222,128,0.08)", color:"#4ade80", border:"1px solid rgba(74,222,128,0.25)", borderRadius:4, padding:"4px 12px", fontSize:"0.72rem", cursor:"pointer", marginRight:6 }}>
      ID {id}
    </button>
  );

  return (
    <div>
      <div style={{ marginBottom:"1.5rem" }}>
        <h2 style={{ color:"#4ade80", margin:0, fontSize:"1.1rem", fontWeight:800 }}>
          IDOR — Insecure Direct Object Reference <VulnBadge type="idor" />
        </h2>
        <p style={{ color:"#64748b", fontSize:"0.78rem", marginTop:6 }}>
          No authentication or ownership check — any user can read any other user's data including secret flags.
        </p>
      </div>

      <Card title="👤 Fetch Any User — /api/users/:id" color="#4ade80" hint="GET">
        <div style={{ marginBottom:"0.75rem" }}>
          <div style={{ fontSize:"0.62rem", color:"#64748b", marginBottom:6 }}>Try IDs:</div>
          {[1,2,3,4].map(id => idBtn(id, setUserId))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <span style={{ fontSize:"0.65rem", color:"#64748b" }}>User ID:</span>
          <input type="number" min={1} value={userId} onChange={e => setUserId(Number(e.target.value))}
            style={{ width:80, background:"rgba(0,0,0,0.4)", border:"1px solid rgba(74,222,128,0.25)", borderRadius:6, color:"#4ade80", padding:"6px 10px", fontFamily:"monospace", fontSize:"0.82rem", outline:"none" }} />
        </div>
        <div style={{ fontSize:"0.65rem", color:"#475569", fontFamily:"monospace", marginBottom:10 }}>
          GET <span style={{ color:"#4ade80" }}>/api/users/{userId}</span>
        </div>
        <Btn onClick={fetchUser} color="#16a34a" disabled={uLoad}>{uLoad ? "Loading…" : "Fetch User"}</Btn>
        {userRes && (
          <div style={{ marginTop:"0.75rem" }}>
            <Output data={userRes} />
            {userRes.secret && (
              <div style={{ marginTop:8, background:"rgba(248,113,113,0.1)", border:"1px solid rgba(248,113,113,0.3)", borderRadius:6, padding:"8px 12px", fontSize:"0.75rem", color:"#f87171", fontFamily:"monospace" }}>
                🚩 Secret leaked: {userRes.secret}
              </div>
            )}
          </div>
        )}
        {uErr && <Output error={uErr} />}
      </Card>

      <Card title="📝 Fetch Any Note — /api/notes/:id" color="#34d399" hint="GET">
        <div style={{ marginBottom:"0.75rem" }}>
          <div style={{ fontSize:"0.62rem", color:"#64748b", marginBottom:6 }}>Try IDs:</div>
          {[1,2,3].map(id => idBtn(id, setNoteId))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <span style={{ fontSize:"0.65rem", color:"#64748b" }}>Note ID:</span>
          <input type="number" min={1} value={noteId} onChange={e => setNoteId(Number(e.target.value))}
            style={{ width:80, background:"rgba(0,0,0,0.4)", border:"1px solid rgba(74,222,128,0.25)", borderRadius:6, color:"#4ade80", padding:"6px 10px", fontFamily:"monospace", fontSize:"0.82rem", outline:"none" }} />
        </div>
        <Btn onClick={fetchNote} color="#059669" disabled={nLoad}>{nLoad ? "Loading…" : "Fetch Note"}</Btn>
        <Output data={noteRes} error={nErr} />
      </Card>

      <Card title="📖 How it works" color="#475569">
        <pre style={{ background:"rgba(0,0,0,0.4)", border:"1px solid rgba(74,222,128,0.2)", borderRadius:6, padding:"10px 14px", color:"#4ade80", fontSize:"0.72rem", margin:0 }}>
{`@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    # VULN: no authentication or authorisation check
    # Any request can read any user's data
    c.execute("SELECT id, username, email, role, secret FROM users WHERE id = ?", (user_id,))
    row = c.fetchone()
    return jsonify({ "id": row[0], ..., "secret": row[4] })`}
        </pre>
      </Card>
    </div>
  );
}
