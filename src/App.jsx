import { useState, useEffect, useCallback } from "react";

const API = "https://pariscope-api.onrender.com";

const MOODS = [
  { label: "Tout", query: "", icon: "✦" },
  { label: "Jazz & Musique", query: "jazz concert musique live", icon: "🎷" },
  { label: "Art & Expo", query: "art exposition culture musée", icon: "🎨" },
  { label: "Classique", query: "orchestre classique symphonie opéra", icon: "🎻" },
  { label: "Festif", query: "fête festival énergie animation", icon: "🎉" },
  { label: "Gratuit", query: "gratuit entrée libre", icon: "🎁" },
];

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

function EventCard({ event, index }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const gradients = [
    "linear-gradient(135deg, #deeaf7 0%, #eef4fb 100%)",
    "linear-gradient(135deg, #fdf3d4 0%, #fef8e8 100%)",
    "linear-gradient(135deg, #f0ede8 0%, #f8f4ee 100%)",
    "linear-gradient(135deg, #e4eef5 0%, #eef4f8 100%)",
    "linear-gradient(135deg, #f5f0e8 0%, #fdf8f0 100%)",
  ];
  return (
    <div
      onClick={() => event.url && window.open(event.url, "_blank")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fffcf7",
        border: `1px solid ${hovered ? "#c0d4e8" : "#ede5d8"}`,
        borderRadius: 18,
        overflow: "hidden",
        display: "flex", flexDirection: "column",
        cursor: event.url ? "pointer" : "default",
        transform: hovered ? "translateY(-5px)" : "translateY(0)",
        boxShadow: hovered ? "0 14px 36px rgba(90,130,170,0.13)" : "0 2px 10px rgba(150,120,90,0.07)",
        transition: "all 0.28s ease",
        animation: "cardIn 0.5s ease both",
        animationDelay: `${index * 55}ms`,
      }}
    >
      <div style={{ height: 155, background: gradients[index % gradients.length], position: "relative", flexShrink: 0, overflow: "hidden" }}>
        {event.image && !imgError ? (
          <img src={event.image} alt={event.title} onError={() => setImgError(true)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease", transform: hovered ? "scale(1.05)" : "scale(1)" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🗼</div>
        )}
        {event.is_free && (
          <div style={{ position: "absolute", top: 10, left: 10, background: "rgba(255,255,255,0.92)", color: "#4a8a5a", fontSize: "0.6rem", fontFamily: "'DM Sans',sans-serif", fontWeight: 500, padding: "3px 9px", borderRadius: 20, letterSpacing: "0.07em", textTransform: "uppercase", border: "1px solid rgba(74,138,90,0.2)" }}>Gratuit</div>
        )}
        {event.similarity_score > 0 && (
          <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,0.88)", color: "#5a8ab5", fontSize: "0.6rem", fontFamily: "'DM Sans',sans-serif", padding: "3px 9px", borderRadius: 20, border: "1px solid rgba(90,138,181,0.2)" }}>{Math.round(event.similarity_score * 100)}% match</div>
        )}
      </div>
      <div style={{ padding: "1.1rem 1.2rem 1.3rem", display: "flex", flexDirection: "column", gap: 5, flex: 1 }}>
        <div style={{ fontSize: "0.62rem", fontFamily: "'DM Sans',sans-serif", color: "#a09080", letterSpacing: "0.1em", textTransform: "uppercase" }}>{event.address || event.city}</div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", fontWeight: 600, color: "#1e1a16", lineHeight: 1.35 }}>{event.title}</div>
        <div style={{ fontSize: "0.78rem", fontFamily: "'DM Sans',sans-serif", fontWeight: 300, color: "#8a7868", lineHeight: 1.65, flex: 1 }}>
          {event.lead_text?.slice(0, 108)}{event.lead_text?.length > 108 ? "…" : ""}
        </div>
        <div style={{ marginTop: 6, paddingTop: 10, borderTop: "1px solid #f0e8de", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.7rem", color: "#b8a898", fontFamily: "'DM Sans',sans-serif" }}>{formatDate(event.date_start)}</span>
          {event.url && <span style={{ fontSize: "0.68rem", color: "#5a8ab5", fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}>Voir →</span>}
        </div>
      </div>
    </div>
  );
}

function MapView({ events }) {
  const [selected, setSelected] = useState(null);
  const mapped = events.filter(e => e.lat && e.lon);
  if (!mapped.length) return <div style={{ textAlign: "center", color: "#b8a898", padding: "3rem", fontFamily: "'Playfair Display',serif", fontStyle: "italic" }}>Aucun événement localisé.</div>;
  const lats = mapped.map(e => e.lat), lons = mapped.map(e => e.lon);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLon = Math.min(...lons), maxLon = Math.max(...lons);
  const pLat = (maxLat - minLat) * 0.18 || 0.01, pLon = (maxLon - minLon) * 0.18 || 0.01;
  const toX = lon => ((lon - (minLon - pLon)) / (maxLon - minLon + 2 * pLon)) * 100;
  const toY = lat => (1 - (lat - (minLat - pLat)) / (maxLat - minLat + 2 * pLat)) * 100;
  return (
    <div>
      <div style={{ background: "linear-gradient(150deg,#e8f2fa 0%,#f8f3ec 55%,#f5f0e4 100%)", border: "1px solid #dde5ee", borderRadius: 20, height: 420, position: "relative", overflow: "hidden" }}>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.22 }}>
          {[...Array(10)].map((_, i) => <line key={`h${i}`} x1="0" y1={`${i * 100 / 9}%`} x2="100%" y2={`${i * 100 / 9}%`} stroke="#7aa3c8" strokeWidth="0.7" />)}
          {[...Array(10)].map((_, i) => <line key={`v${i}`} x1={`${i * 100 / 9}%`} y1="0" x2={`${i * 100 / 9}%`} y2="100%" stroke="#7aa3c8" strokeWidth="0.7" />)}
        </svg>
        <div style={{ position: "absolute", top: 14, left: 18, fontFamily: "'Playfair Display',serif", fontSize: "0.82rem", color: "#8a9eb5", fontStyle: "italic" }}>Paris — {mapped.length} lieux</div>
        {mapped.map(ev => {
          const isSel = selected?.id === ev.id;
          return (
            <div key={ev.id} style={{ position: "absolute", left: `${toX(ev.lon)}%`, top: `${toY(ev.lat)}%`, transform: "translate(-50%,-50%)", zIndex: isSel ? 10 : 1 }}>
              <div onClick={() => setSelected(isSel ? null : ev)} style={{ width: 13, height: 13, borderRadius: "50%", background: isSel ? "#5a8ab5" : "#a8c4de", border: `2px solid ${isSel ? "#3a6a94" : "#fff"}`, boxShadow: isSel ? "0 0 0 4px rgba(90,138,181,0.2)" : "0 2px 6px rgba(90,130,170,0.22)", cursor: "pointer", transition: "all 0.2s" }} />
              {isSel && (
                <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#fffcf7", border: "1px solid #dde8f0", borderRadius: 12, padding: "8px 12px", whiteSpace: "nowrap", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", boxShadow: "0 6px 20px rgba(90,130,170,0.14)", fontFamily: "'Playfair Display',serif", fontSize: "0.78rem", color: "#1e1a16", zIndex: 20 }}>
                  {ev.title}
                  <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.62rem", color: "#a09080", marginTop: 2 }}>{ev.address}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {selected && (
        <div style={{ marginTop: 10, background: "#fffcf7", border: "1px solid #dde5ee", borderRadius: 14, padding: "0.9rem 1.2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "0.95rem", color: "#1e1a16" }}>{selected.title}</div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.72rem", color: "#a09080", marginTop: 2 }}>{selected.address} · {formatDate(selected.date_start)}</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {selected.url && <a href={selected.url} target="_blank" rel="noreferrer" style={{ background: "#5a8ab5", color: "#fff", padding: "6px 14px", borderRadius: 20, fontSize: "0.7rem", textDecoration: "none", fontFamily: "'DM Sans',sans-serif" }}>Voir →</a>}
            <button onClick={() => setSelected(null)} style={{ background: "none", border: "1px solid #dde5ee", borderRadius: 20, padding: "6px 12px", fontSize: "0.7rem", color: "#b8a898", cursor: "pointer" }}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PariScope() {
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMood, setActiveMood] = useState(0);
  const [view, setView] = useState("grid");
  const [hasSearched, setHasSearched] = useState(false);
  const [waking, setWaking] = useState(false);

  const fetchEvents = useCallback(async (q) => {
    setLoading(true); setHasSearched(true);
    try {
      const url = q?.trim() ? `${API}/search?q=${encodeURIComponent(q)}&limit=12` : `${API}/events?limit=12`;
      const res = await fetch(url);
      if (!res.ok) { setWaking(true); setTimeout(() => fetchEvents(q), 4000); return; }
      setWaking(false);
      const data = await res.json();
      setEvents(data.results || data.events || []);
    } catch { setWaking(true); setTimeout(() => fetchEvents(q), 4000); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchEvents(""); }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#f8f3ec;}
        @keyframes cardIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:0.35;transform:scale(0.9)}50%{opacity:1;transform:scale(1.15)}}
        input:focus{outline:none;}
        ::placeholder{color:#c0b0a0;}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-thumb{background:#d4c8b8;border-radius:4px;}
      `}</style>

      <div style={{ minHeight: "100vh", background: "#f8f3ec", fontFamily: "'DM Sans', sans-serif" }}>

        {/* NAV */}
        <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(248,243,236,0.95)", backdropFilter: "blur(16px)", borderBottom: "1px solid #ede5d8", padding: "1rem 2.5rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.5rem", fontWeight: 700, color: "#1e1a16" }}>Pari</span>
            <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.5rem", fontWeight: 400, fontStyle: "italic", color: "#5a8ab5" }}>Scope</span>
          </div>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {[{ id: "grid", label: "Grille" }, { id: "map", label: "Carte" }].map(v => (
              <button key={v.id} onClick={() => setView(v.id)} style={{ padding: "5px 16px", borderRadius: 20, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.72rem", fontWeight: 400, background: view === v.id ? "#5a8ab5" : "transparent", color: view === v.id ? "#fff" : "#a09080", border: `1px solid ${view === v.id ? "#5a8ab5" : "#ddd5c8"}`, transition: "all 0.2s" }}>
                {v.label}
              </button>
            ))}
          </div>
        </nav>

        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "0 2rem 5rem" }}>

          {/* HERO */}
          <div style={{ padding: "4rem 0 2.5rem", maxWidth: 700, animation: "fadeUp 0.7s ease" }}>
            <div style={{ fontSize: "0.62rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "#a09080", marginBottom: "1.2rem" }}>
              Paris · événements · ce soir
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(2.4rem,5.5vw,4rem)", fontWeight: 600, color: "#1e1a16", lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: "1.4rem" }}>
              Qu'est-ce qu'on fait<br />
              <em style={{ color: "#5a8ab5", fontWeight: 400 }}>ce soir à Paris ?</em>
            </h1>

            {/* SEARCH */}
            <form onSubmit={e => { e.preventDefault(); fetchEvents(query); }}>
              <div style={{ display: "flex", background: "#fffcf7", border: "1.5px solid #d8e4f0", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 20px rgba(90,138,181,0.09)" }}>
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Un concert jazz, une expo gratuite, quelque chose de festif…"
                  style={{ flex: 1, padding: "0.95rem 1.2rem", background: "transparent", border: "none", fontFamily: "'DM Sans',sans-serif", fontWeight: 300, fontSize: "0.88rem", color: "#2a2420" }}
                />
                <button type="submit" style={{ background: "linear-gradient(135deg,#7aaed0 0%,#4a84b8 100%)", border: "none", padding: "0 1.8rem", color: "#fff", fontFamily: "'DM Sans',sans-serif", fontSize: "0.78rem", fontWeight: 500, cursor: "pointer", letterSpacing: "0.04em", transition: "opacity 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                  onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
                  Chercher
                </button>
              </div>
            </form>
            <p style={{ marginTop: "0.7rem", fontSize: "0.74rem", color: "#b8a898", fontWeight: 300, lineHeight: 1.6 }}>
              Langage naturel — notre IA comprend vos envies et trouve les meilleurs événements.
            </p>
          </div>

          {/* MOOD CHIPS */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "2.5rem", animation: "fadeUp 0.7s ease 0.12s both" }}>
            {MOODS.map((mood, i) => {
              const active = activeMood === i;
              return (
                <button key={i} onClick={() => { setActiveMood(i); setQuery(mood.query); fetchEvents(mood.query); }} style={{ padding: "0.45rem 1.1rem", borderRadius: 50, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: "0.74rem", fontWeight: active ? 500 : 400, border: `1px solid ${active ? "#7aaed0" : "#ddd5c8"}`, background: active ? "linear-gradient(135deg,#deeaf7,#e8f3fb)" : "#fffcf7", color: active ? "#2a6a9a" : "#8a7868", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <span style={{ fontSize: "0.78rem" }}>{mood.icon}</span>{mood.label}
                </button>
              );
            })}
          </div>

          {/* WAKING */}
          {waking && <div style={{ textAlign: "center", padding: "0.8rem", marginBottom: "1rem", color: "#a09080", fontSize: "0.78rem", fontWeight: 300 }}>☕ Le serveur se réveille, merci de patienter ~30 secondes…</div>}

          {/* LOADING */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "5rem 0" }}>
              <div style={{ display: "flex", gap: 10 }}>
                {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#7aaed0", animation: "pulse 1.3s ease infinite", animationDelay: `${i * 0.22}s` }} />)}
              </div>
              <div style={{ marginTop: "1.2rem", fontFamily: "'Playfair Display',serif", fontStyle: "italic", color: "#b8a898", fontSize: "0.9rem" }}>On cherche pour vous…</div>
            </div>
          )}

          {/* COUNT */}
          {!loading && hasSearched && events.length > 0 && (
            <div style={{ marginBottom: "1rem", fontSize: "0.72rem", color: "#b8a898", fontWeight: 300, animation: "fadeUp 0.4s ease" }}>
              {events.length} événement{events.length > 1 ? "s" : ""}
              {query && <span style={{ color: "#7aaed0" }}> · « {query} »</span>}
            </div>
          )}

          {/* GRID */}
          {!loading && view === "grid" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: "1.1rem" }}>
              {events.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
            </div>
          )}

          {/* MAP */}
          {!loading && view === "map" && <div style={{ animation: "fadeUp 0.5s ease" }}><MapView events={events} /></div>}

          {/* EMPTY */}
          {!loading && hasSearched && events.length === 0 && !waking && (
            <div style={{ textAlign: "center", padding: "5rem 0", animation: "fadeUp 0.5s ease" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🥐</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.2rem", color: "#8a7868", fontStyle: "italic" }}>Rien trouvé pour cette recherche…</div>
              <div style={{ color: "#b8a898", fontSize: "0.78rem", marginTop: "0.5rem", fontWeight: 300 }}>Essayez "jazz", "gratuit" ou "exposition"</div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <footer style={{ borderTop: "1px solid #ede5d8", padding: "1.4rem 2.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fffcf7" }}>
          <span style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontSize: "0.82rem", color: "#b8a898" }}>Données en temps réel · Paris Open Data 🗼</span>
          <span style={{ fontSize: "0.65rem", color: "#c8b8a8", letterSpacing: "0.08em", fontWeight: 300 }}>Built by Hadil Khelili</span>
        </footer>
      </div>
    </>
  );
}
