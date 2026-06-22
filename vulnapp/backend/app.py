"""
VulnApp - Intentionally Vulnerable Python Backend
==================================================
WARNING: This application is INTENTIONALLY INSECURE.
         Run ONLY in an isolated environment. NEVER expose to the internet.

Vulnerabilities included:
  1. SQL Injection        – /api/users/search, /api/login
  2. Command Injection    – /api/ping, /api/dns-lookup
  3. File Upload (unsafe) – /api/upload  (no type/size check, path traversal)
  4. Broken Auth          – hardcoded credentials, no rate limiting
  5. IDOR                 – /api/users/<id>  (no auth check)
  6. Reflected XSS        – /api/greet  (echoes input unsanitised)
"""

import os
import sqlite3
import subprocess
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

DB_PATH      = "vulnapp.db"
UPLOAD_DIR   = os.path.join(os.path.dirname(__file__), "..", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ─── Database Setup ───────────────────────────────────────────────────────────

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            password TEXT NOT NULL,
            email    TEXT,
            role     TEXT DEFAULT 'user',
            secret   TEXT
        );
        CREATE TABLE IF NOT EXISTS notes (
            id      INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title   TEXT,
            content TEXT
        );
        INSERT OR IGNORE INTO users (id, username, password, email, role, secret)
        VALUES
          (1, 'admin',   'admin123',   'admin@vulnapp.com',   'admin', 'FLAG{admin_secret_key}'),
          (2, 'alice',   'password1',  'alice@vulnapp.com',   'user',  'FLAG{alice_private_data}'),
          (3, 'bob',     'qwerty',     'bob@vulnapp.com',     'user',  'FLAG{bob_sensitive_info}'),
          (4, 'charlie', 'letmein',    'charlie@vulnapp.com', 'user',  'FLAG{charlie_flag_here}');
        INSERT OR IGNORE INTO notes (id, user_id, title, content)
        VALUES
          (1, 1, 'Admin Note',   'Server maintenance on Sunday'),
          (2, 2, 'Alice Note',   'My bank PIN is 1234'),
          (3, 3, 'Bob Note',     'AWS key: AKIA1234FAKE5678');
    """)
    conn.commit()
    conn.close()


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "app": "VulnApp", "version": "1.0.0"})


# ── 1. SQL INJECTION ──────────────────────────────────────────────────────────

@app.route("/api/users/search", methods=["GET"])
def search_users():
    """
    VULN: SQL Injection via 'q' parameter.
    Try: q=' OR '1'='1
         q=' UNION SELECT 1,username,password,email,role,secret FROM users--
    """
    q = request.args.get("q", "")
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    # INTENTIONALLY VULNERABLE – raw string interpolation
    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{q}%'"
    try:
        c.execute(query)
        rows = c.fetchall()
        results = [{"id": r[0], "username": r[1], "email": r[2], "role": r[3]} for r in rows]
    except Exception as e:
        conn.close()
        return jsonify({"error": str(e), "query": query}), 400
    conn.close()
    return jsonify({"results": results, "count": len(results), "query": query})


@app.route("/api/login", methods=["POST"])
def login():
    """
    VULN: SQL Injection in login.
    Try: username=' OR '1'='1'--  password=anything
    """
    data     = request.get_json(force=True, silent=True) or {}
    username = data.get("username", "")
    password = data.get("password", "")
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    # INTENTIONALLY VULNERABLE
    query = f"SELECT id, username, role, secret FROM users WHERE username='{username}' AND password='{password}'"
    try:
        c.execute(query)
        row = c.fetchone()
    except Exception as e:
        conn.close()
        return jsonify({"error": str(e), "query": query}), 400
    conn.close()
    if row:
        return jsonify({"success": True, "user": {"id": row[0], "username": row[1], "role": row[2], "secret": row[3]}, "query": query})
    return jsonify({"success": False, "message": "Invalid credentials", "query": query}), 401


# ── 2. COMMAND INJECTION ──────────────────────────────────────────────────────

@app.route("/api/ping", methods=["POST"])
def ping():
    """
    VULN: OS Command Injection via 'host' parameter.
    Try: host=127.0.0.1; whoami
         host=127.0.0.1 && cat /etc/passwd
         host=127.0.0.1; ls -la /
    """
    data = request.get_json(force=True, silent=True) or {}
    host = data.get("host", "127.0.0.1")
    # INTENTIONALLY VULNERABLE – shell=True with user input
    cmd = f"ping -c 2 {host}"
    try:
        result = subprocess.check_output(cmd, shell=True, stderr=subprocess.STDOUT, timeout=10)
        output = result.decode("utf-8", errors="replace")
    except subprocess.TimeoutExpired:
        output = "Command timed out"
    except subprocess.CalledProcessError as e:
        output = e.output.decode("utf-8", errors="replace")
    except Exception as e:
        output = str(e)
    return jsonify({"command": cmd, "output": output})


@app.route("/api/dns-lookup", methods=["POST"])
def dns_lookup():
    """
    VULN: OS Command Injection via 'domain' parameter.
    Try: domain=google.com; id
         domain=google.com && cat /etc/hostname
    """
    data   = request.get_json(force=True, silent=True) or {}
    domain = data.get("domain", "google.com")
    # INTENTIONALLY VULNERABLE
    cmd = f"nslookup {domain}"
    try:
        result = subprocess.check_output(cmd, shell=True, stderr=subprocess.STDOUT, timeout=10)
        output = result.decode("utf-8", errors="replace")
    except Exception as e:
        output = str(e)
    return jsonify({"command": cmd, "output": output})


# ── 3. FILE UPLOAD (UNSAFE) ───────────────────────────────────────────────────

@app.route("/api/upload", methods=["POST"])
def upload():
    """
    VULN: Unrestricted file upload.
    - No file type validation (can upload .php, .py, .sh, .exe)
    - No file size limit
    - Path traversal: filename=../../app.py (overwrites source)
    Try uploading a file named: ../../backend/app.py
    Or upload a .py shell script.
    """
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    f = request.files["file"]
    if f.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    # INTENTIONALLY VULNERABLE – uses raw filename, no sanitisation
    save_path = os.path.join(UPLOAD_DIR, f.filename)
    f.save(save_path)

    file_size = os.path.getsize(save_path)
    return jsonify({
        "success": True,
        "filename": f.filename,
        "saved_to": save_path,
        "size_bytes": file_size,
        "message": f"File '{f.filename}' uploaded successfully (no validation performed)"
    })


@app.route("/api/uploads", methods=["GET"])
def list_uploads():
    """List all uploaded files."""
    files = []
    for fn in os.listdir(UPLOAD_DIR):
        fp = os.path.join(UPLOAD_DIR, fn)
        files.append({"filename": fn, "size_bytes": os.path.getsize(fp)})
    return jsonify({"files": files})


@app.route("/api/uploads/<filename>", methods=["GET"])
def serve_upload(filename):
    """Serve any uploaded file — no auth check."""
    return send_from_directory(UPLOAD_DIR, filename)


# ── 4. IDOR (Insecure Direct Object Reference) ────────────────────────────────

@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    """
    VULN: IDOR – no authentication or authorisation check.
    Any user can fetch any other user's data including secrets.
    Try: /api/users/1  /api/users/2  /api/users/3
    """
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, username, email, role, secret FROM users WHERE id = ?", (user_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"id": row[0], "username": row[1], "email": row[2], "role": row[3], "secret": row[4]})


# ── 5. REFLECTED XSS ──────────────────────────────────────────────────────────

@app.route("/api/greet", methods=["GET"])
def greet():
    """
    VULN: Reflected XSS – name parameter echoed without sanitisation.
    Try: name=<script>alert('XSS')</script>
    """
    name = request.args.get("name", "World")
    # INTENTIONALLY VULNERABLE – raw HTML with unsanitised input
    html = f"<h1>Hello, {name}!</h1><p>Welcome to VulnApp.</p>"
    return html, 200, {"Content-Type": "text/html"}


# ── 6. Notes (for IDOR demo) ──────────────────────────────────────────────────

@app.route("/api/notes/<int:note_id>", methods=["GET"])
def get_note(note_id):
    """VULN: IDOR on notes – no ownership check."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, user_id, title, content FROM notes WHERE id = ?", (note_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Note not found"}), 404
    return jsonify({"id": row[0], "user_id": row[1], "title": row[2], "content": row[3]})


# ─── Main ─────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    print("\n⚠️  VulnApp running — FOR TESTING ONLY ⚠️")
    print("   http://localhost:5000\n")
    app.run(host="0.0.0.0", port=5000, debug=True)
