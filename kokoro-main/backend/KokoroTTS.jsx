import { useState } from "react";
import { api } from "./api";

export default function KokoroTTS() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("af_heart");
  const [speed, setSpeed] = useState(1);
  const [audioUrl, setAudioUrl] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    setAudioUrl(null);
    try {
      const res = await api.post("/tts", { text, voice, speed });
      const blob = new Blob([res.data], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e) {
      setError("Échec de la génération. Vérifie l’API FastAPI et espeak-ng.");
    } finally {
      setLoading(false);
    }
  }

  async function download() {
    if (!audioUrl) return;
    setDownloading(true);
    try {
      const a = document.createElement("a");
      a.href = audioUrl;
      a.download = "tts.wav";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "40px auto", fontFamily: "system-ui, sans-serif" }}>
      <h2 style={{ marginBottom: 12 }}>Kokoro TTS</h2>

      <label style={{ display: "block", fontSize: 14, marginBottom: 6 }}>Texte</label>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Écris le texte à synthétiser…"
        style={{ width: "100%", padding: 10 }}
      />

      <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
        <div>
          <label style={{ display: "block", fontSize: 14, marginBottom: 6 }}>Voix</label>
          <select value={voice} onChange={(e) => setVoice(e.target.value)}>
            <option value="af_heart">af_heart (FR)</option>
            <option value="af_bella">af_bella (EN)</option>
            <option value="af_nicole">af_nicole (EN)</option>
            <option value="am_adam">am_adam (EN)</option>
          </select>
        </div>

        <div>
          <label style={{ display: "block", fontSize: 14, marginBottom: 6 }}>
            Vitesse: {speed.toFixed(2)}
          </label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
        </div>
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
        <button onClick={generate} disabled={loading || !text.trim()}>
          {loading ? "Génération..." : "Générer la voix"}
        </button>
        <button onClick={download} disabled={!audioUrl || downloading}>
          {downloading ? "Téléchargement..." : "Télécharger WAV"}
        </button>
      </div>

      {error && <div style={{ color: "crimson", marginTop: 12 }}>{error}</div>}

      {audioUrl && (
        <div style={{ marginTop: 16 }}>
          <audio controls src={audioUrl} />
        </div>
      )}
    </div>
  );
}
