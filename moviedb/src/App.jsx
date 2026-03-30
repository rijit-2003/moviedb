import { useState, useEffect } from "react";

const GROQ_API_KEY = "YOUR_GROQ_API_KEY";
const TMDB_API_KEY = "YOUR_TMDB_API_KEY";
const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const LANGUAGES = ["Any","English","Hindi","Korean","Japanese","French","Spanish","Tamil","Telugu","Bengali"];
const MOODS = ["🧠 Mind-bending","😂 Light & Fun","😭 Emotional","🔥 Action-packed","😱 Thriller","💕 Romantic","👻 Horror","🌌 Epic / Sci-Fi"];
const FORMATS = ["Movie","Web Series","Both"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const Tag = ({ label, active, onClick }) => (
  <button onClick={onClick} className={`tag-btn${active ? " tag-active" : ""}`}>{label}</button>
);

const MovieCard = ({ movie, delay = 0 }) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.4s ease ${delay}ms, transform 0.4s ease ${delay}ms, border-color 0.2s, box-shadow 0.2s`,
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${hovered ? "rgba(99,179,237,0.35)" : "rgba(255,255,255,0.07)"}`,
        borderRadius: "14px",
        overflow: "hidden",
        cursor: "pointer",
        boxShadow: hovered ? "0 20px 48px rgba(0,0,0,0.45)" : "0 4px 16px rgba(0,0,0,0.2)",
      }}
    >
      <div style={{ position: "relative" }}>
        {movie.poster
          ? <img src={movie.poster} alt={movie.title} style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", display: "block", transition: "transform 0.35s ease", transform: hovered ? "scale(1.04)" : "scale(1)" }} />
          : <div style={{ width: "100%", aspectRatio: "2/3", background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "rgba(255,255,255,0.1)" }}>🎬</div>
        }
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(9,11,19,0.96) 0%, rgba(9,11,19,0.15) 55%, transparent 80%)" }} />
        <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(9,11,19,0.8)", backdropFilter: "blur(6px)", borderRadius: "6px", padding: "3px 9px", fontSize: "12px", color: "#90cdf4", fontWeight: 600, fontFamily: "'Outfit', sans-serif", border: "1px solid rgba(99,179,237,0.2)" }}>
          ★ {movie.rating}
        </div>
        {movie.year && <div style={{ position: "absolute", top: 10, left: 10, background: "rgba(9,11,19,0.8)", backdropFilter: "blur(6px)", borderRadius: "6px", padding: "3px 9px", fontSize: "12px", color: "rgba(255,255,255,0.45)", fontFamily: "'Outfit', sans-serif", border: "1px solid rgba(255,255,255,0.08)" }}>{movie.year}</div>}
      </div>
      <div style={{ padding: "14px 16px 18px" }}>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", fontWeight: 600, color: "rgba(255,255,255,0.92)", marginBottom: 6, lineHeight: 1.3 }}>{movie.title}</div>
        <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.32)", fontFamily: "'Outfit', sans-serif", lineHeight: 1.65 }}>{movie.reason}</div>
      </div>
    </div>
  );
};

const Modal = ({ onClose, children }) => (
  <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(14px)", padding: "16px" }}>
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#0d1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "18px", padding: "28px 28px 24px", maxWidth: 480, width: "100%", boxShadow: "0 32px 80px rgba(0,0,0,0.6)" }}>
      {children}
    </div>
  </div>
);

const Sec = ({ label, children }) => (
  <div>
    <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: "12px", letterSpacing: "0.1em", color: "rgba(255,255,255,0.28)", marginBottom: 12, textTransform: "uppercase", fontWeight: 500 }}>{label}</div>
    {children}
  </div>
);

const textareaStyle = {
  width: "100%",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px",
  padding: "14px 16px",
  color: "rgba(255,255,255,0.88)",
  fontFamily: "'Outfit', sans-serif",
  fontSize: "15px",
  outline: "none",
  resize: "none",
  boxSizing: "border-box",
  lineHeight: 1.65,
  transition: "border-color 0.15s ease",
};

const btnPrimary = {
  background: "rgba(99,179,237,0.92)",
  border: "none",
  borderRadius: "10px",
  padding: "14px 36px",
  color: "#060a14",
  fontFamily: "'Outfit', sans-serif",
  fontWeight: 700,
  fontSize: "15px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  letterSpacing: "0.01em",
};

export default function App() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ favMovies: "", whyLike: "", moods: [], format: "Both", language: "Any", subtitles: true, recentOnly: false });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refineModal, setRefineModal] = useState(false);
  const [refineText, setRefineText] = useState("");
  const [error, setError] = useState("");
  const [apiKeys, setApiKeys] = useState({ groq: GROQ_API_KEY, tmdb: TMDB_API_KEY });
  const [keyModal, setKeyModal] = useState(false);
  const [tempKeys, setTempKeys] = useState({ groq: "", tmdb: "" });

  const fetchTMDB = async (title) => {
    try {
      const res = await fetch(`${TMDB_BASE}/search/multi?api_key=${apiKeys.tmdb}&query=${encodeURIComponent(title)}&include_adult=false`);
      const d = await res.json();
      const it = d.results?.[0];
      if (!it) return null;
      return { poster: it.poster_path ? `${TMDB_IMG}${it.poster_path}` : null, rating: it.vote_average?.toFixed(1) || "N/A", year: (it.release_date || it.first_air_date || "").slice(0, 4) };
    } catch { return null; }
  };

  const buildPrompt = (p, ref = "") => `You are a world-class film curator.
User taste profile:
- Favourites: ${p.favMovies}
- What they love: ${p.whyLike}
- Moods: ${p.moods.join(", ") || "Any"}
- Format: ${p.format}
- Language: ${p.language}
- Subtitles OK: ${p.subtitles}
- Recent only: ${p.recentOnly}
${ref ? `- Refine: ${ref}` : ""}
Return ONLY a raw JSON array of 9 objects: {"title","year","reason"}. No markdown. No preamble. Favour hidden gems.`;

  const getRecs = async (ref = "") => {
    setLoading(true); setError("");
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKeys.groq}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: buildPrompt(profile, ref) }], temperature: 0.85 }),
      });
      const d = await res.json();
      if (d.error) throw new Error(d.error.message);
      const txt = d.choices[0].message.content.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(txt);
      const enriched = await Promise.all(parsed.map(async (m, i) => { await sleep(i * 90); const t = await fetchTMDB(m.title); return { ...m, ...t }; }));
      setResults(enriched); setStep(2);
    } catch (e) { setError("Something went wrong: " + e.message); }
    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: #090b13; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 10px; }
        textarea:focus, input:focus { border-color: rgba(99,179,237,0.55) !important; box-shadow: 0 0 0 3px rgba(99,179,237,0.07) !important; outline: none; }

        .tag-btn {
          padding: 10px 18px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.09);
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.45);
          cursor: pointer;
          font-size: 14px;
          font-family: 'Outfit', sans-serif;
          font-weight: 400;
          transition: all 0.15s ease;
          white-space: nowrap;
          letter-spacing: 0.01em;
          line-height: 1;
        }
        .tag-btn:hover { border-color: rgba(255,255,255,0.2); color: rgba(255,255,255,0.72); }
        .tag-active {
          border-color: rgba(99,179,237,0.6) !important;
          background: rgba(99,179,237,0.13) !important;
          color: #90cdf4 !important;
          font-weight: 500 !important;
        }

        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.7}50%{opacity:0.2} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }

        .btn-primary:hover { background: rgba(99,179,237,1) !important; transform: translateY(-1px); box-shadow: 0 8px 28px rgba(99,179,237,0.28) !important; }
        .btn-primary:active { transform: translateY(0) !important; }
        .btn-primary:disabled { background: rgba(255,255,255,0.06) !important; color: rgba(255,255,255,0.18) !important; cursor: not-allowed !important; transform: none !important; box-shadow: none !important; }

        .btn-ghost { background: transparent; border: 1px solid rgba(255,255,255,0.1); border-radius: 9px; padding: 10px 18px; color: rgba(255,255,255,0.4); font-size: 14px; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.15s; }
        .btn-ghost:hover { border-color: rgba(255,255,255,0.22); color: rgba(255,255,255,0.75); }

        .btn-outline-blue { background: transparent; border: 1px solid rgba(99,179,237,0.3); border-radius: 9px; padding: 10px 18px; color: #90cdf4; font-size: 14px; cursor: pointer; font-family: 'Outfit', sans-serif; font-weight: 500; transition: all 0.15s; }
        .btn-outline-blue:hover { background: rgba(99,179,237,0.09); border-color: rgba(99,179,237,0.55); }

        .nav-link { background: transparent; border: none; padding: 7px 14px; color: rgba(255,255,255,0.32); font-size: 14px; cursor: pointer; font-family: 'Outfit', sans-serif; transition: color 0.15s; border-radius: 6px; }
        .nav-link:hover { color: rgba(255,255,255,0.72); }
        .nav-link.active { color: rgba(255,255,255,0.92); font-weight: 500; }

        .movies-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
        .toggle-row { display: flex; align-items: center; gap: 11px; cursor: pointer; padding: 10px 0; }
        .toggle-box { width: 20px; height: 20px; border-radius: 6px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .results-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; gap: 16px; }
        .results-actions { display: flex; gap: 8px; }

        @media (max-width: 640px) {
          .movies-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .form-row-2 { grid-template-columns: 1fr; gap: 0; }
          .form-row-2 > div:first-child { margin-bottom: 30px; }
          .nav-logo-text { display: none; }
          .results-header { flex-direction: column; align-items: flex-start; }
          .results-actions { width: 100%; }
          .results-actions .btn-ghost,
          .results-actions .btn-outline-blue { flex: 1; text-align: center; }
          .landing-features { flex-direction: column !important; align-items: stretch !important; }
          .landing-features > div { width: auto !important; }
          .tag-btn { padding: 10px 15px; font-size: 13.5px; }
        }

        @media (max-width: 400px) {
          .movies-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
        }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#090b13", color: "rgba(255,255,255,0.85)", fontFamily: "'Outfit', sans-serif" }}>

        {/* Ambient glow */}
        <div style={{ position: "fixed", top: 0, left: "50%", transform: "translateX(-50%)", width: 900, height: 380, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(66,153,225,0.065) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

        {/* NAV */}
        <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(9,11,19,0.88)", backdropFilter: "blur(18px)", borderBottom: "1px solid rgba(255,255,255,0.055)", padding: "0 20px" }}>
          <div style={{ maxWidth: 1060, margin: "0 auto", display: "flex", alignItems: "center", height: 58 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginRight: 24 }}>
              <div style={{ width: 30, height: 30, borderRadius: "8px", background: "rgba(99,179,237,0.14)", border: "1px solid rgba(99,179,237,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🎬</div>
              <span className="nav-logo-text" style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 16, color: "rgba(255,255,255,0.92)", letterSpacing: "-0.01em" }}>CineMatch</span>
            </div>
            <div style={{ display: "flex", gap: 2 }}>
              {["Profile","Picks"].map((n, i) => (
                <button key={n} className={`nav-link${(step <= 1 && i === 0)||(step === 2 && i === 1) ? " active" : ""}`}
                  onClick={() => { if (i === 0) setStep(step === 2 ? 1 : step); if (i === 1 && results.length) setStep(2); }}
                >{n}</button>
              ))}
            </div>
            <div style={{ flex: 1 }} />
            <button className="btn-ghost" style={{ fontSize: "13px", padding: "7px 14px" }} onClick={() => setKeyModal(true)}>API Keys</button>
          </div>
        </nav>

        {/* CONTENT */}
        <div style={{ position: "relative", zIndex: 1, maxWidth: 1000, margin: "0 auto", padding: "0 20px 80px" }}>

          {/* LANDING */}
          {step === 0 && (
            <div className="fade-up" style={{ textAlign: "center", paddingTop: 80 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(99,179,237,0.08)", border: "1px solid rgba(99,179,237,0.18)", borderRadius: "6px", padding: "6px 14px", marginBottom: 30 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#90cdf4", display: "inline-block", animation: "pulse 2s infinite" }} />
                <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11.5px", color: "#90cdf4", letterSpacing: "0.14em", fontWeight: 500 }}>AI-POWERED · FREE</span>
              </div>

              <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "clamp(38px,7vw,68px)", fontWeight: 700, lineHeight: 1.08, marginBottom: 18, letterSpacing: "-0.03em", color: "rgba(255,255,255,0.95)" }}>
                Films that feel<br /><span style={{ color: "#90cdf4" }}>made for you.</span>
              </h1>

              <p style={{ color: "rgba(255,255,255,0.32)", fontSize: "16px", maxWidth: 340, margin: "0 auto 50px", lineHeight: 1.75 }}>
                Tell us what you love and why. We'll curate your perfect watchlist.
              </p>

              <div className="landing-features" style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 52, flexWrap: "wrap" }}>
                {[["🎬","Any format","Movies or series"],["🌍","Any language","From Hollywood to Bollywood"],["🧠","Deep match","Why you love, not just what"]].map(([icon, title, sub]) => (
                  <div key={title} style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "12px", padding: "22px 20px", width: 185, textAlign: "center" }}>
                    <div style={{ fontSize: 24, marginBottom: 10 }}>{icon}</div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: "14px", color: "rgba(255,255,255,0.82)", marginBottom: 5 }}>{title}</div>
                    <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.26)", lineHeight: 1.55 }}>{sub}</div>
                  </div>
                ))}
              </div>

              <button className="btn-primary" style={btnPrimary} onClick={() => setStep(1)}>Build my taste profile →</button>
            </div>
          )}

          {/* FORM */}
          {step === 1 && (
            <div className="fade-up" style={{ maxWidth: 640, margin: "48px auto 0" }}>
              <div style={{ marginBottom: 32 }}>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "26px", fontWeight: 700, color: "rgba(255,255,255,0.92)", marginBottom: 7, letterSpacing: "-0.02em" }}>Your taste profile</h2>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "15px" }}>The more you share, the better your picks.</p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>

                <Sec label="Favourite movies or shows">
                  <textarea rows={3} placeholder="Interstellar, Dark, Mirzapur, Parasite, Squid Game…" value={profile.favMovies}
                    onChange={(e) => setProfile({ ...profile, favMovies: e.target.value })} style={textareaStyle} />
                </Sec>

                <Sec label="What do you love about them?">
                  <textarea rows={3} placeholder="Complex characters, mind-bending plots, dark humour…" value={profile.whyLike}
                    onChange={(e) => setProfile({ ...profile, whyLike: e.target.value })} style={textareaStyle} />
                </Sec>

                <Sec label="Mood right now">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                    {MOODS.map((m) => <Tag key={m} label={m} active={profile.moods.includes(m)}
                      onClick={() => setProfile({ ...profile, moods: profile.moods.includes(m) ? profile.moods.filter(x => x !== m) : [...profile.moods, m] })} />)}
                  </div>
                </Sec>

                <div className="form-row-2">
                  <Sec label="Format">
                    <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
                      {FORMATS.map((f) => <Tag key={f} label={f} active={profile.format === f} onClick={() => setProfile({ ...profile, format: f })} />)}
                    </div>
                  </Sec>

                  <Sec label="Extras">
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {[["subtitles","Subtitles OK"],["recentOnly","Recent only (2015+)"]].map(([k, lbl]) => (
                        <div key={k} className="toggle-row" onClick={() => setProfile({ ...profile, [k]: !profile[k] })}>
                          <div className="toggle-box" style={{ border: `1px solid ${profile[k] ? "rgba(99,179,237,0.7)" : "rgba(255,255,255,0.12)"}`, background: profile[k] ? "rgba(99,179,237,0.2)" : "transparent" }}>
                            {profile[k] && <span style={{ color: "#90cdf4", fontSize: 12, lineHeight: 1, fontWeight: 600 }}>✓</span>}
                          </div>
                          <span style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)" }}>{lbl}</span>
                        </div>
                      ))}
                    </div>
                  </Sec>
                </div>

                <Sec label="Language preference">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                    {LANGUAGES.map((l) => <Tag key={l} label={l} active={profile.language === l} onClick={() => setProfile({ ...profile, language: l })} />)}
                  </div>
                </Sec>

                {error && (
                  <div style={{ color: "#fc8181", fontSize: "14px", padding: "13px 16px", background: "rgba(245,101,101,0.07)", borderRadius: "9px", border: "1px solid rgba(245,101,101,0.14)" }}>
                    {error}
                  </div>
                )}

                <button className="btn-primary" style={{ ...btnPrimary, width: "100%", padding: "16px" }} disabled={loading || !profile.favMovies} onClick={() => getRecs()}>
                  {loading ? "Analysing your taste…" : "Find my films →"}
                </button>
              </div>
            </div>
          )}

          {/* RESULTS */}
          {step === 2 && (
            <div style={{ paddingTop: 44 }}>
              <div className="results-header">
                <div>
                  <p style={{ fontSize: "12px", letterSpacing: "0.11em", color: "rgba(255,255,255,0.24)", textTransform: "uppercase", marginBottom: 6, fontWeight: 500 }}>Your picks</p>
                  <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "clamp(22px,4vw,28px)", fontWeight: 700, color: "rgba(255,255,255,0.92)", letterSpacing: "-0.02em" }}>Curated for you</h2>
                </div>
                <div className="results-actions">
                  <button className="btn-ghost" onClick={() => setStep(1)}>← Edit</button>
                  <button className="btn-outline-blue" onClick={() => setRefineModal(true)}>Refine picks</button>
                </div>
              </div>

              {loading
                ? <div style={{ textAlign: "center", padding: "80px 0" }}>
                    <div style={{ width: 36, height: 36, border: "2px solid rgba(99,179,237,0.14)", borderTopColor: "#90cdf4", borderRadius: "50%", margin: "0 auto 18px", animation: "spin 0.8s linear infinite" }} />
                    <div style={{ color: "rgba(255,255,255,0.2)", fontSize: "12px", letterSpacing: "0.13em", textTransform: "uppercase" }}>Curating your watchlist…</div>
                  </div>
                : <div className="movies-grid">
                    {results.map((m, i) => <MovieCard key={i} movie={m} delay={i * 55} />)}
                  </div>
              }
            </div>
          )}
        </div>
      </div>

      {/* REFINE MODAL */}
      {refineModal && (
        <Modal onClose={() => setRefineModal(false)}>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "19px", fontWeight: 700, color: "rgba(255,255,255,0.92)", marginBottom: 6 }}>Refine picks</h3>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", marginBottom: 18, lineHeight: 1.65 }}>Tell us what to adjust — more of something, less of another.</p>
          <textarea rows={4} placeholder="More Korean, less action, something from the 90s…"
            value={refineText} onChange={(e) => setRefineText(e.target.value)}
            style={{ ...textareaStyle, marginBottom: 18 }} />
          <div style={{ display: "flex", gap: 9, justifyContent: "flex-end" }}>
            <button className="btn-ghost" onClick={() => setRefineModal(false)}>Cancel</button>
            <button className="btn-primary" style={{ ...btnPrimary, padding: "11px 24px", fontSize: "14px" }} onClick={async () => { setRefineModal(false); await getRecs(refineText); setRefineText(""); }}>Apply →</button>
          </div>
        </Modal>
      )}

      {/* API KEYS MODAL */}
      {keyModal && (
        <Modal onClose={() => setKeyModal(false)}>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "19px", fontWeight: 700, color: "rgba(255,255,255,0.92)", marginBottom: 6 }}>API Keys</h3>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", marginBottom: 22, lineHeight: 1.65 }}>Stored in memory only. Never sent anywhere else.</p>
          {[["groq","Groq API Key","gsk_…"],["tmdb","TMDB API Key","eyJ…"]].map(([k, lbl, ph]) => (
            <div key={k} style={{ marginBottom: 18 }}>
              <label style={{ display: "block", fontSize: "11px", color: "rgba(255,255,255,0.28)", marginBottom: 8, fontFamily: "'Outfit', sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>{lbl}</label>
              <input type="password" placeholder={ph} value={tempKeys[k]} onChange={(e) => setTempKeys({ ...tempKeys, [k]: e.target.value })}
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "9px", padding: "12px 14px", color: "rgba(255,255,255,0.82)", fontFamily: "'Outfit', sans-serif", fontSize: "14px", outline: "none" }} />
            </div>
          ))}
          <div style={{ display: "flex", gap: 9, justifyContent: "flex-end", marginTop: 8 }}>
            <button className="btn-ghost" onClick={() => setKeyModal(false)}>Cancel</button>
            <button className="btn-primary" style={{ ...btnPrimary, padding: "11px 24px", fontSize: "14px" }} onClick={() => { setApiKeys({ groq: tempKeys.groq || apiKeys.groq, tmdb: tempKeys.tmdb || apiKeys.tmdb }); setKeyModal(false); }}>Save</button>
          </div>
        </Modal>
      )}
    </>
  );
}