import { useState } from "react";

const CLE = "mapai-demo-bandeau";
const style = {
  position: "fixed", left: 16, bottom: 16, zIndex: 900, width: "min(300px, calc(100vw - 110px))", padding: "12px 14px",
  borderRadius: 12, font: "400 13px/1.45 system-ui, sans-serif", color: "#f1f1f1", background: "#1f1f23", textAlign: "left",
};

export default function BandeauDemo() {
  const [visible, setVisible] = useState(() => localStorage.getItem(CLE) !== "ferme");
  if (!visible) return null;

  const fermer = () => {
    localStorage.setItem(CLE, "ferme");
    setVisible(false);
  };

  return (
    <div role="note" style={style}>
      Version de démonstration, sans serveur. Tout e-mail et mot de passe est accepté : n’utilisez pas vos vrais identifiants.
      <div style={{ display: "flex", marginTop: 8 }}>
        <a href="https://github.com/SaifDoha/MapAI" style={{ color: "#ff8a8a" }}>Voir le code</a>
        <button type="button" onClick={fermer}
          style={{ marginLeft: "auto", border: 0, background: "none", color: "inherit", cursor: "pointer", font: "inherit" }}>
          Fermer
        </button>
      </div>
    </div>
  );
}
