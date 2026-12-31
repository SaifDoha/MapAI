import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API_BASE from "../../config";
import "../../Components/admin/admin.css";

// ── Helpers ───────────────────────────────────────────────────
const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "–";

const scoreColor = (score) => {
  if (score == null) return "#94a3b8";
  if (score > 40) return "#ef4444";
  if (score >= 25) return "#f59e0b";
  return "#22c55e";
};

// ── Badges ────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending:  { cls: "admin-badge admin-badge--pending",  label: "En attente" },
    approved: { cls: "admin-badge admin-badge--active",   label: "Approuvé" },
    rejected: { cls: "admin-badge admin-badge--rejected", label: "Rejeté" },
    open:     { cls: "admin-badge admin-badge--freemium", label: "Ouvert" },
    resolved: { cls: "admin-badge admin-badge--active",   label: "Résolu" },
    closed:   { cls: "admin-badge admin-badge--user",     label: "Fermé" },
  };
  const b = map[status] || { cls: "admin-badge admin-badge--user", label: status };
  return <span className={b.cls}>{b.label}</span>;
}

function RecoBadge({ rec }) {
  const map = {
    APPROVE:     { cls: "admin-badge admin-badge--active",   label: "✓ APPROUVER" },
    REJECT:      { cls: "admin-badge admin-badge--rejected", label: "✗ REJETER" },
    NEED_REVIEW: { cls: "admin-badge admin-badge--pending",  label: "~ RÉVISION" },
  };
  if (!rec) return null;
  const b = map[rec] || { cls: "admin-badge admin-badge--user", label: rec };
  return <span className={b.cls}>{b.label}</span>;
}

// ── Score Circle ──────────────────────────────────────────────
function ScoreRing({ score }) {
  const r = 22, circ = 2 * Math.PI * r;
  const filled = score != null ? (score / 100) * circ : 0;
  const color = scoreColor(score);
  return (
    <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
      <svg width={56} height={56} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={28} cy={28} r={r} fill="none" stroke="#e2e8f0" strokeWidth={5} />
        <circle cx={28} cy={28} r={r} fill="none" stroke={color} strokeWidth={5}
          strokeDasharray={circ} strokeDashoffset={circ - filled}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.4s" }} />
      </svg>
      <span style={{
        position: "absolute", inset: 0, display: "flex", alignItems: "center",
        justifyContent: "center", fontWeight: 700, fontSize: 13, color,
      }}>{score ?? "–"}</span>
    </div>
  );
}

// ── Stats Row ─────────────────────────────────────────────────
function StatsRow({ items }) {
  return (
    <div className="admin-stats-grid" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)`, marginBottom: 24 }}>
      {items.map((it) => (
        <div key={it.label} className="admin-stat-card" style={{ borderLeft: `3px solid ${it.color}` }}>
          <div className="admin-stat-label">{it.label}</div>
          <div className="admin-stat-num" style={{ color: it.color, fontSize: '1.6rem' }}>{it.value ?? 0}</div>
        </div>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SUBMISSION CARD  —  "Voir détail / Générer IA" redirige vers
//                    /admin/submission/:id (SubmissionReview)
// ════════════════════════════════════════════════════════════════
function SubmissionCard({ s, onRefresh }) {
  const navigate = useNavigate();
  const score    = s.agent_score ?? s.ai_score;
  const hasAIData = (() => {
    try {
      const fields = JSON.parse(s.ai_completed_fields || 'null');
      return Array.isArray(fields) && fields.length > 0;
    } catch { return false; }
  })();

  return (
    <div className="admin-card" style={{
      marginBottom: 12,
      borderLeft: `4px solid ${s.status === 'pending' ? "var(--primary-red)" : s.status === "approved" ? "#22c55e" : "#ef4444"}`,
      borderRadius: "var(--radius-lg)", overflow: "hidden",
    }}>
      <div style={{ padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        {/* Infos principales */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            {s.logo_url && (
              <img src={s.logo_url} alt="" style={{ width: 32, height: 32, borderRadius: 8, objectFit: "contain", border: "1px solid #e5e5e5" }} />
            )}
            <span className="admin-tool-name">{s.name_outil || s.name}</span>
            <StatusBadge status={s.status} />
            {s.agent_recommendation && <RecoBadge rec={s.agent_recommendation} />}
            {hasAIData && (
              <span style={{ fontSize: 11, background: "rgba(99,102,241,0.1)", color: "#4f46e5", padding: "2px 8px", borderRadius: 99, fontWeight: 700 }}>
                🤖 Fiche complétée par IA
              </span>
            )}
          </div>
          <a href={s.tool_url || s.url} target="_blank" rel="noreferrer"
            className="ai-source-link" style={{ fontSize: 12, display: "block", marginBottom: 6 }}
            onClick={e => e.stopPropagation()}>
            {s.tool_url || s.url}
          </a>
          <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", flexWrap: "wrap", gap: "3px 14px" }}>
            <span>👤 {s.submitter_name || s.user_name || "Visiteur"}</span>
            <span>✉️ {s.submitter_email || "–"}</span>
            <span>📅 {fmtDate(s.created_at)}</span>
            {s.category && <span>🏷️ {s.category}</span>}
            {s.pricing  && <span>💰 {s.pricing}</span>}
          </div>
          {s.description && (
            <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--text-body)", lineHeight: 1.5,
              display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {s.description}
            </p>
          )}
        </div>

        {/* Score + bouton */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, flexShrink: 0 }}>
          {score != null && <ScoreRing score={score} />}

          {/* ✅ Bouton principal — redirige vers la page de révision */}
          <button
            onClick={() => navigate(`/admin/submission/${s.id}`)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "9px 16px", borderRadius: 8, border: "none",
              background: s.status === 'pending' ? "#C00000" : "#f3f4f6",
              color: s.status === 'pending' ? "#fff" : "#374151",
              fontWeight: 700, fontSize: ".82rem", cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "background .15s",
            }}
          >
            {s.status === 'pending' ? (
              <><span>🤖</span> Générer IA &amp; Réviser</>
            ) : (
              <><span>👁️</span> Voir la fiche</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// HELP TICKET CARD  (inchangée)
// ════════════════════════════════════════════════════════════════
function HelpCard({ ticket, onRefresh }) {
  const [aiReply, setAiReply]         = useState("");
  const [editedReply, setEditedReply] = useState("");
  const [loading, setLoading]         = useState(false);
  const [expanded, setExpanded]       = useState(false);
  const [replies, setReplies]         = useState([]);
  const [repliesLoaded, setRepliesLoaded] = useState(false);

  const typeColor = { Technique: "#6366f1", Facturation: "#f59e0b", Général: "#22c55e", Autre: "#94a3b8" };
  const color = typeColor[ticket.type] || "#94a3b8";

  const loadReplies = async () => {
    if (repliesLoaded) return;
    try {
      const r = await fetch(`${API_BASE}/help/index.php?id=${ticket.id}`, { credentials: "include" });
      const d = await r.json();
      if (d.replies) { setReplies(d.replies); setRepliesLoaded(true); }
    } catch {}
  };

  const handleExpand = () => { if (!expanded) loadReplies(); setExpanded(e => !e); };

  const generateReply = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/admin_ai/index.php`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_ai_help_reply", ticket_id: ticket.id }),
      });
      const d = await r.json();
      if (d.success) { setAiReply(d.ai_response); setEditedReply(d.ai_response); }
    } catch { alert("Erreur réseau"); }
    setLoading(false);
  };

  const sendReply = async () => {
    if (!editedReply.trim()) return;
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/ai_agent/messaging.php`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_ai_response", ticket_id: ticket.id, message: editedReply }),
      });
      const d = await r.json();
      if (d.success) {
        setAiReply(""); setEditedReply("");
        setRepliesLoaded(false); loadReplies(); onRefresh();
      } else alert(d.message || "Erreur");
    } catch { alert("Erreur réseau"); }
    setLoading(false);
  };

  const updateStatus = async (newStatus) => {
    setLoading(true);
    try {
      await fetch(`${API_BASE}/help/index.php`, {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_status", ticket_id: ticket.id, status: newStatus }),
      });
      onRefresh();
    } catch {}
    setLoading(false);
  };

  return (
    <div className="admin-card" style={{ marginBottom: 12, padding: 18, borderLeft: `4px solid ${color}`, borderRadius: "var(--radius-lg)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
            <span className="admin-tool-name">#{ticket.id} — {ticket.subject}</span>
            <StatusBadge status={ticket.status} />
            <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 11, fontWeight: 600, background: `${color}22`, color }}>{ticket.type}</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", flexWrap: "wrap", gap: "3px 10px", marginBottom: 6 }}>
            <span>👤 {ticket.guest_name || ticket.user_name || "Visiteur"}</span>
            <span>✉️ {ticket.guest_email || ticket.user_email || "–"}</span>
            <span>📅 {fmtDate(ticket.created_at)}</span>
            {ticket.tool_name && <span>🛠️ {ticket.tool_name}</span>}
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-body)", lineHeight: 1.5,
            display: "-webkit-box", WebkitLineClamp: expanded ? "unset" : 2,
            WebkitBoxOrient: "vertical", overflow: "hidden" }}>{ticket.description}</p>
        </div>
        <button onClick={handleExpand} className="admin-btn admin-btn--ghost admin-btn--sm">
          {expanded ? "▲ Réduire" : "▼ Répondre"}
        </button>
      </div>

      {expanded && (
        <div style={{ marginTop: 16 }}>
          {replies.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Conversation ({replies.length} message{replies.length > 1 ? "s" : ""})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 260, overflowY: "auto" }}>
                {replies.map((rep) => {
                  const isAdmin = rep.is_admin == 1 || rep.is_admin === true;
                  return (
                    <div key={rep.id} style={{
                      alignSelf: isAdmin ? "flex-end" : "flex-start", maxWidth: "80%",
                      background: isAdmin ? "#dbeafe" : "#f1f5f9",
                      borderRadius: isAdmin ? "12px 4px 12px 12px" : "4px 12px 12px 12px",
                      padding: "8px 12px",
                    }}>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 3 }}>
                        {isAdmin ? "👤 Admin" : rep.sender_name || "Utilisateur"} · {fmtDate(rep.created_at)}
                      </div>
                      <p style={{ margin: 0, fontSize: 13, color: "var(--text-dark)", lineHeight: 1.5 }}>{rep.message}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="ai-detail-panel">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-dark)" }}>🤖 Réponse IA</span>
              <button onClick={generateReply} disabled={loading} className="admin-btn admin-btn--sm"
                style={{ background: "#6366f1", color: "#fff", borderColor: "#6366f1" }}>
                {loading && !aiReply ? "Génération..." : aiReply ? "Regénérer" : "Générer"}
              </button>
            </div>
            {aiReply && (
              <>
                <div className="admin-label">Modifiez avant envoi :</div>
                <textarea value={editedReply} onChange={(e) => setEditedReply(e.target.value)}
                  className="admin-textarea" style={{ minHeight: 110 }} />
                <div className="admin-actions" style={{ marginTop: 8 }}>
                  <button onClick={sendReply} disabled={loading} className="admin-btn admin-btn--approve"
                    style={{ background: "#22c55e", color: "#fff", borderColor: "#22c55e" }}>
                    ✓ Valider & Envoyer
                  </button>
                  <button onClick={() => { setAiReply(""); setEditedReply(""); }} className="admin-btn admin-btn--ghost">
                    Annuler
                  </button>
                </div>
              </>
            )}
          </div>
          <div className="admin-actions" style={{ marginTop: 12 }}>
            <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>Changer statut :</span>
            {["open","pending","resolved","closed"].filter(st => st !== ticket.status).map(st => (
              <button key={st} onClick={() => updateStatus(st)} disabled={loading}
                className="admin-btn admin-btn--ghost admin-btn--sm">
                → {st === "open" ? "Rouvrir" : st === "pending" ? "Pending" : st === "resolved" ? "Résolu" : "Fermer"}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// MAIN PAGE
// ════════════════════════════════════════════════════════════════
export default function AdminNotifications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const normalizeTab = (tab) => (tab === "help" || tab === "tickets") ? "help" : "submissions";
  const [activeTab, setActiveTab]     = useState(normalizeTab(searchParams.get("tab")));
  const [submissions, setSubmissions] = useState([]);
  const [tickets, setTickets]         = useState([]);
  const [loadingSub, setLoadingSub]   = useState(false);
  const [loadingTick, setLoadingTick] = useState(false);
  const [subFilter, setSubFilter]     = useState("all");
  const [tickFilter, setTickFilter]   = useState("all");
  const [search, setSearch]           = useState("");

  function switchTab(tab) {
    const next = normalizeTab(tab);
    setActiveTab(next); setSearch(""); setSearchParams({ tab: next });
  }

  const subStats = {
    total:      submissions.length,
    pending:    submissions.filter(s => s.status === "pending").length,
    approved:   submissions.filter(s => s.status === "approved").length,
    rejected:   submissions.filter(s => s.status === "rejected").length,
    high_score: submissions.filter(s => (s.agent_score ?? 0) > 40).length,
  };
  const tickStats = {
    total:    tickets.length,
    open:     tickets.filter(t => t.status === "open").length,
    pending:  tickets.filter(t => t.status === "pending").length,
    resolved: tickets.filter(t => t.status === "resolved").length,
    closed:   tickets.filter(t => t.status === "closed").length,
  };

  const fetchSubmissions = useCallback(async () => {
    setLoadingSub(true);
    try {
      const r = await fetch(`${API_BASE}/admin_ai/index.php`, { credentials: "include" });
      const d = await r.json();
      if (d.success) setSubmissions(d.suggestions || []);
    } catch {}
    setLoadingSub(false);
  }, []);

  const fetchTickets = useCallback(async () => {
    setLoadingTick(true);
    try {
      const r = await fetch(`${API_BASE}/help/index.php?admin=1`, { credentials: "include" });
      const d = await r.json();
      if (Array.isArray(d)) setTickets(d);
    } catch {}
    setLoadingTick(false);
  }, []);

  useEffect(() => { fetchSubmissions(); fetchTickets(); }, [fetchSubmissions, fetchTickets]);
  useEffect(() => { setActiveTab(normalizeTab(searchParams.get("tab"))); }, [searchParams]);

  const filteredSubs = submissions.filter(s => {
    const mf = subFilter === "all" || s.status === subFilter;
    const ms = !search || (s.name_outil || s.name || "").toLowerCase().includes(search.toLowerCase())
      || (s.submitter_email || "").toLowerCase().includes(search.toLowerCase())
      || (s.submitter_name  || "").toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  const filteredTicks = tickets.filter(t => {
    const mf = tickFilter === "all" || t.status === tickFilter;
    const ms = !search || (t.subject || "").toLowerCase().includes(search.toLowerCase())
      || (t.guest_name || t.user_name || "").toLowerCase().includes(search.toLowerCase())
      || (t.guest_email || "").toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-title">🔔 Centre de Notifications</h1>
          <p className="admin-subtitle">Gérez les soumissions d'outils et les demandes d'aide utilisateurs</p>
        </div>
        <button onClick={() => { fetchSubmissions(); fetchTickets(); }} className="admin-btn admin-btn--ghost">
          ↻ Actualiser
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)", marginBottom: 24, gap: 4 }}>
        {[
          { id: "submissions", label: "Soumissions d'outils", count: subStats.pending,  countColor: "#f59e0b" },
          { id: "help",        label: "Demandes d'aide",      count: tickStats.open,    countColor: "#ef4444" },
        ].map(t => (
          <button key={t.id} onClick={() => switchTab(t.id)} style={{
            padding: "10px 20px", border: "none", cursor: "pointer",
            fontSize: 14, fontWeight: activeTab === t.id ? 700 : 500,
            background: activeTab === t.id ? "var(--bg-card)" : "#f1f5f9",
            color: activeTab === t.id ? "var(--primary-red)" : "var(--text-muted)",
            borderRadius: "10px 10px 0 0",
            borderBottom: activeTab === t.id ? "2px solid var(--primary-red)" : "2px solid transparent",
            display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s",
          }}>
            {t.label}
            {t.count > 0 && (
              <span style={{ background: t.countColor, color: "#fff", borderRadius: 10, padding: "1px 7px", fontSize: 11, fontWeight: 700 }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── SOUMISSIONS ──────────────────────────────────────────── */}
      {activeTab === "submissions" && (
        <>
          <StatsRow items={[
            { label: "Total",       value: subStats.total,      color: "#3b82f6" },
            { label: "En attente",  value: subStats.pending,    color: "#f59e0b" },
            { label: "Approuvés",   value: subStats.approved,   color: "#22c55e" },
            { label: "Rejetés",     value: subStats.rejected,   color: "#ef4444" },
            { label: "Risque > 40", value: subStats.high_score, color: "#ef4444" },
          ]} />

          <div className="admin-card-header" style={{ background: "#fff", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-color)", marginBottom: 16, padding: "14px 16px" }}>
            <input type="text" placeholder="🔍 Rechercher outil, email..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="admin-input" style={{ maxWidth: 300 }} />
            <div className="admin-actions">
              {["all","pending","approved","rejected"].map(f => (
                <button key={f} onClick={() => setSubFilter(f)}
                  className={`admin-btn admin-btn--sm ${subFilter === f ? "" : "admin-btn--ghost"}`}
                  style={subFilter === f ? { background: "var(--primary-red)", color: "#fff", borderColor: "var(--primary-red)" } : {}}>
                  {f === "all" ? "Tous" : f === "pending" ? "En attente" : f === "approved" ? "Approuvés" : "Rejetés"}
                </button>
              ))}
            </div>
          </div>

          {loadingSub ? (
            <div className="admin-empty-state"><div>⏳ Chargement des soumissions...</div></div>
          ) : filteredSubs.length === 0 ? (
            <div className="admin-empty-state"><strong>Aucune soumission</strong><span>Aucun résultat pour ces filtres.</span></div>
          ) : (
            <>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>
                {filteredSubs.length} soumission{filteredSubs.length > 1 ? "s" : ""} affichée{filteredSubs.length > 1 ? "s" : ""}
              </div>
              {filteredSubs.map(s => <SubmissionCard key={s.id} s={s} onRefresh={fetchSubmissions} />)}
            </>
          )}
        </>
      )}

      {/* ── HELP ─────────────────────────────────────────────────── */}
      {activeTab === "help" && (
        <>
          <StatsRow items={[
            { label: "Total",   value: tickStats.total,    color: "#3b82f6" },
            { label: "Ouverts", value: tickStats.open,     color: "#ef4444" },
            { label: "Pending", value: tickStats.pending,  color: "#f59e0b" },
            { label: "Résolus", value: tickStats.resolved, color: "#22c55e" },
            { label: "Fermés",  value: tickStats.closed,   color: "#94a3b8" },
          ]} />

          <div className="admin-card-header" style={{ background: "#fff", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-color)", marginBottom: 16, padding: "14px 16px" }}>
            <input type="text" placeholder="🔍 Rechercher sujet, nom, email..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="admin-input" style={{ maxWidth: 300 }} />
            <div className="admin-actions">
              {["all","open","pending","resolved","closed"].map(f => (
                <button key={f} onClick={() => setTickFilter(f)}
                  className={`admin-btn admin-btn--sm ${tickFilter === f ? "" : "admin-btn--ghost"}`}
                  style={tickFilter === f ? { background: "var(--primary-red)", color: "#fff", borderColor: "var(--primary-red)" } : {}}>
                  {f === "all" ? "Tous" : f === "open" ? "Ouverts" : f === "pending" ? "Pending" : f === "resolved" ? "Résolus" : "Fermés"}
                </button>
              ))}
            </div>
          </div>

          {loadingTick ? (
            <div className="admin-empty-state"><div>⏳ Chargement des tickets...</div></div>
          ) : filteredTicks.length === 0 ? (
            <div className="admin-empty-state"><strong>Aucun ticket</strong><span>Aucun résultat pour ces filtres.</span></div>
          ) : (
            <>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>
                {filteredTicks.length} ticket{filteredTicks.length > 1 ? "s" : ""} affiché{filteredTicks.length > 1 ? "s" : ""}
              </div>
              {filteredTicks.map(t => <HelpCard key={t.id} ticket={t} onRefresh={fetchTickets} />)}
            </>
          )}
        </>
      )}
    </div>
  );
}