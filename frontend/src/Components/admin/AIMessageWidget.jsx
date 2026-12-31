import { useState } from "react";

import API_BASE from "../../config";

/**
 * AIMessageWidget — Widget de messagerie IA pour visiteurs et utilisateurs
 *
 * Props:
 *   - isUser: bool (true = utilisateur connecté, false = visiteur)
 *   - userName: string
 *   - userEmail: string
 */
export default function AIMessageWidget({ isUser = false, userName = "", userEmail = "" }) {
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("Général");
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);

    try {
      if (isUser) {
        // Utilisateur connecté → crée un ticket dans help/index.php
        const r = await fetch(`${API_BASE}/help/index.php`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            subject: subject || `Message de ${name}`,
            desc: message,
            name,
            email,
          }),
        });
        const d = await r.json();
        if (d.success || d.id) {
          setSubmitted(true);
          setAiResponse({
            message: "Votre message a bien été reçu ! Notre équipe vous répondra bientôt.",
            is_ticket: true,
            ticket_id: d.id,
          });
        } else {
          alert(d.message || "Erreur lors de l'envoi");
        }
      } else {
        // Visiteur → endpoint messaging avec réponse IA automatique
        const r = await fetch(`${API_BASE}/ai_agent/messaging.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "visitor_message",
            name: name || "Visiteur",
            email: email || "",
            message,
          }),
        });
        const d = await r.json();
        if (d.success) {
          setSubmitted(true);
          setAiResponse({
            message: d.ai_response,
            is_auto: true,
          });
        } else {
          alert(d.message || "Erreur réseau");
        }
      }
    } catch {
      alert("Erreur de connexion au serveur");
    }

    setLoading(false);
  };

  const reset = () => {
    setMessage("");
    setSubject("");
    setSubmitted(false);
    setAiResponse(null);
  };

  // Styles
  const inputStyle = {
    width: "100%", padding: "10px 14px", border: "1px solid #d1d5db",
    borderRadius: 8, fontSize: 14, fontFamily: "inherit", boxSizing: "border-box",
    outline: "none",
  };

  const labelStyle = { display: "block", fontWeight: 600, fontSize: 13, color: "#374151", marginBottom: 5 };

  if (submitted && aiResponse) {
    return (
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 28, maxWidth: 560 }}>
        {/* Success state */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}></div>
          <h3 style={{ margin: "0 0 8px", color: "#0f172a", fontSize: 20 }}>Message envoyé !</h3>
          {aiResponse.is_ticket && (
            <p style={{ margin: "0 0 4px", color: "#374151", fontSize: 14 }}>
              Ticket #{aiResponse.ticket_id} créé. Notre équipe vous répondra bientôt.
            </p>
          )}
        </div>

        {/* AI auto-response for visitors */}
        {aiResponse.is_auto && (
          <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 18 }}></span>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#0369a1" }}>Réponse automatique IA</span>
              <span style={{ fontSize: 11, color: "#0ea5e9", background: "#e0f2fe", padding: "1px 8px", borderRadius: 10 }}>
                Auto-générée
              </span>
            </div>
            <p style={{ margin: 0, color: "#0c4a6e", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {aiResponse.message}
            </p>
          </div>
        )}

        {!isUser && (
          <div style={{ background: "#fef9c3", border: "1px solid #fde68a", borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13, color: "#92400e" }}>
            Créez un compte pour un meilleur suivi de vos demandes et une réponse personnalisée de notre équipe.
          </div>
        )}

        <button onClick={reset} style={{ width: "100%", padding: "10px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 28, maxWidth: 560 }}>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
          Nous contacter
        </h3>
        <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
          {isUser
            ? "Notre équipe vous répondra dans les meilleurs délais."
            : "Envoyez votre message — notre IA génèrera une réponse immédiate."}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Visitor fields */}
        {!isUser && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Votre nom</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                placeholder="Nom (facultatif)" style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com (facultatif)" style={inputStyle} />
            </div>
          </>
        )}

        {/* User fields */}
        {isUser && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Type de demande</label>
              <select value={type} onChange={(e) => setType(e.target.value)} style={{ ...inputStyle, appearance: "none" }}>
                <option>Général</option>
                <option>Signalement</option>
                <option>Suggestion</option>
                <option>Problème technique</option>
                <option>Soumission d'outil</option>
                <option>Autre</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>Sujet</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)}
                placeholder="Résumé de votre demande" style={inputStyle} required />
            </div>
          </>
        )}

        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Message *</label>
          <textarea
            value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="Décrivez votre demande en détail..."
            required
            style={{ ...inputStyle, minHeight: 130, resize: "vertical" }}
          />
        </div>

        {!isUser && (
          <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 8, padding: 10, marginBottom: 16, fontSize: 12, color: "#0369a1" }}>
            Notre IA générera une réponse automatique immédiate à votre message.
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !message.trim()}
          style={{
            width: "100%", padding: "12px", border: "none", borderRadius: 10, cursor: "pointer",
            fontWeight: 700, fontSize: 15, transition: "opacity 0.2s",
            background: loading ? "#9ca3af" : "#3b82f6", color: "#fff",
            opacity: (!message.trim() && !loading) ? 0.6 : 1,
          }}
        >
          {loading ? "Envoi en cours..." : isUser ? "Envoyer ma demande" : "Envoyer (réponse IA immédiate)"}
        </button>
      </form>
    </div>
  );
}