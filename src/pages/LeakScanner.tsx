import React, { useState } from "react";

type Mode = "email" | "domain";

type BreachSample = {
  source?: string;
  leak_type?: string;
  compromised_at?: string;
  subdomain?: string;
  // tambahan fields jika ada
};

type LeakResult = {
  found: boolean;
  count?: number;
  sources?: string[];
  samples?: BreachSample[];
};

export default function LeakScanner() {
  const BACKEND_PORT = 9999;
  const API_BASE_URL = `http://${window.location.hostname}:${BACKEND_PORT}`;

  const [mode, setMode] = useState<Mode>("email");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LeakResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const title = "LeakLens — Leak Scanner";
  const description =
    "LeakLens scans multiple internal sources to verify whether an email address or domain appears in known data breaches. Use the options below to check an account or a domain.";

  const resetStateFor = (m: Mode) => {
    setMode(m);
    setInput("");
    setResult(null);
    setError(null);
  };

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const validateDomain = (val: string) =>
    /^(?!-)[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/.test(val.trim());

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setResult(null);

    const value = input.trim();
    if (!value) {
      setError("Masukkan nilai terlebih dahulu.");
      return;
    }
    if (mode === "email" && !validateEmail(value)) {
      setError("Format email tidak valid.");
      return;
    }
    if (mode === "domain" && !validateDomain(value)) {
      setError("Format domain tidak valid (contoh: example.com).");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "email"
          ? `${API_BASE_URL}/api/leak/email`
          : `${API_BASE_URL}/api/leak/domain`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: value }),
      });

      if (!res.ok) {
        let errorMessage = `Server returned status ${res.status}`;
        try {
          const errJson = await res.json();
          errorMessage = errJson?.error || errorMessage;
        } catch {
          const txt = await res.text();
          errorMessage = txt || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();

      // normalize backend result into LeakResult
      const leak: LeakResult = {
        found: !!data?.found,
        count: data?.count ?? (Array.isArray(data?.samples) ? data.samples.length : 0),
        sources: Array.isArray(data?.sources) ? data.sources : [],
        samples: Array.isArray(data?.samples) ? data.samples : [],
      };

      setResult(leak);
    } catch (err: any) {
      console.error("Leak scan error:", err);
      setError(
        err?.message ||
          `Terjadi kesalahan saat menghubungi server. Pastikan serverbot berjalan di ${API_BASE_URL} dan port ${BACKEND_PORT} terbuka.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Small presentational subcomponent: breach card
  function BreachCard({ sample }: { sample: BreachSample }) {
    return (
      <div className="bg-slate-800/60 border border-cyan-500/10 rounded-lg p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 flex-shrink-0 rounded-md bg-gradient-to-b from-slate-900/60 to-slate-800/40 border border-cyan-700/40 flex items-center justify-center">
            {/* simple icon box */}
            <svg className="w-7 h-7 text-orange-400" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M8 16h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white font-mono truncate">
                {sample.source || "Unknown Source"}
              </h3>
              <span className="text-xs text-gray-400 font-mono">
                {sample.compromised_at ? new Date(sample.compromised_at).toLocaleDateString() : ""}
              </span>
            </div>

            <p className="text-sm text-gray-300 mt-2 font-mono">
              {sample.leak_type ? sample.leak_type : "Compromised data"}{" "}
              {sample.subdomain ? <span className="ml-2 text-xs text-cyan-300">({sample.subdomain})</span> : null}
            </p>

            <div className="mt-3 flex items-center gap-3">
              <button className="px-3 py-2 text-sm rounded-md border border-cyan-600/30 text-cyan-300 hover:bg-slate-800 transition font-mono">
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-16 max-w-5xl">
      {/* Inline CSS for small confetti animation */}
      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity:1; }
          100% { transform: translateY(80vh) rotate(360deg); opacity:0.9; }
        }
        .confetti {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 2px;
          animation: confettiFall linear infinite;
          opacity: 0.95;
        }
      `}</style>

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 font-mono text-white tracking-wide">
          {title}
        </h1>
        <p className="text-gray-300 font-mono text-base max-w-3xl mx-auto leading-relaxed">
          {description}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-center gap-4 mb-8">
        <button
          onClick={() => resetStateFor("email")}
          className={`px-6 py-3 rounded-lg font-mono text-sm transition transform ${
            mode === "email"
              ? "bg-gradient-to-r from-cyan-600 to-orange-500 text-white shadow-lg"
              : "bg-slate-900 border border-cyan-500/30 text-gray-200 hover:scale-[1.02]"
          }`}
        >
          Check Email Account
        </button>

        <button
          onClick={() => resetStateFor("domain")}
          className={`px-6 py-3 rounded-lg font-mono text-sm transition transform ${
            mode === "domain"
              ? "bg-gradient-to-r from-cyan-600 to-orange-500 text-white shadow-lg"
              : "bg-slate-900 border border-cyan-500/30 text-gray-200 hover:scale-[1.02]"
          }`}
        >
          Check Domain
        </button>
      </div>

      {/* Main panel */}
      <div className="bg-slate-900 border border-cyan-500/20 p-6 rounded-2xl shadow-lg">
        {/* Result Big Panel (when we have result) */}
        {result ? (
          <>
            {/* Success = not found */}
            {!result.found ? (
              <div className="relative overflow-hidden rounded-xl p-8 mb-6 text-center bg-gradient-to-b from-slate-800/40 to-slate-900/30 border border-green-500/30">
                {/* Confetti elements */}
                <div className="pointer-events-none">
                  {/* 12 confetti pieces positioned differently */}
                  {Array.from({ length: 12 }).map((_, i) => {
                    const left = Math.round((i / 12) * 100);
                    const delay = (i % 5) * 0.4;
                    const duration = 4 + (i % 4);
                    const bg =
                      i % 4 === 0 ? "#22c55e" : i % 4 === 1 ? "#06b6d4" : i % 4 === 2 ? "#f97316" : "#60a5fa";
                    return (
                      <div
                        key={i}
                        className="confetti"
                        style={{
                          left: `${left}%`,
                          top: "-8vh",
                          background: bg,
                          animationDuration: `${duration}s`,
                          animationDelay: `${delay}s`,
                          transform: `translateY(-10vh) rotate(${i * 30}deg)`,
                        }}
                      />
                    );
                  })}
                </div>

                <div className="py-8">
                  <div className="text-6xl md:text-7xl font-bold text-green-400 font-mono">0</div>
                  <div className="text-2xl text-green-400 font-bold font-mono">Data Breaches</div>

                  <p className="mt-4 text-gray-300 max-w-2xl mx-auto">
                    Good news — no pwnage found! This {mode === "email" ? "email address" : "domain"} wasn't found in any of the breaches loaded into our internal dataset.
                  </p>
                </div>
              </div>
            ) : (
              // Found = show list of breaches and count
              <div className="mb-6">
                <div className="rounded-xl p-6 bg-gradient-to-b from-slate-800/60 to-slate-900/50 border border-orange-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-300 font-mono">Email Breach History</div>
                      <div className="text-5xl font-bold text-orange-400 font-mono">{result.count ?? 1}</div>
                      <div className="text-sm text-gray-300 mt-1">Data breaches affecting this {mode === "email" ? "email address" : "domain"}</div>
                    </div>

                    <div className="text-right">
                      <div className="inline-block px-3 py-2 bg-slate-900/40 rounded-md border border-cyan-500/20">
                        <span className="text-xs text-gray-200 font-mono">Status</span>
                        <div className="text-sm font-bold text-orange-300">Compromised</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cards for each sample */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  {result.samples && result.samples.length > 0 ? (
                    result.samples.map((s, idx) => <BreachCard key={idx} sample={s} />)
                  ) : (
                    <div className="text-gray-300 p-6">No detailed samples returned by backend.</div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          // no result yet: show initial friendly note
          <div className="text-center py-8">
            <p className="text-gray-400 font-mono">
              Pilih metode pemeriksaan di atas lalu masukkan email atau domain untuk memeriksa apakah terdapat kebocoran di data internal kami.
            </p>
          </div>
        )}

        {/* Form area (always visible) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-xl font-bold font-mono text-orange-400 mb-1">
            {mode === "email" ? "Pemeriksaan Akun Email" : "Pemeriksaan Domain"}
          </h2>

          <label className="block text-sm text-gray-300 font-mono">
            {mode === "email" ? "Masukkan Email address" : "Masukkan Domain"}
          </label>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === "email" ? "you@example.com" : "example.com"}
            className="w-full px-4 py-3 bg-slate-800 border border-cyan-500/30 rounded-md text-white font-mono 
                       focus:border-orange-400 focus:ring focus:ring-orange-400/30 outline-none"
          />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-md bg-gradient-to-r from-cyan-600 to-orange-500 text-white font-mono border border-cyan-500/30 hover:scale-[1.02] transition"
            >
              {loading ? "Checking..." : mode === "email" ? "Check Email" : "Check Domain"}
            </button>

            <button
              type="button"
              onClick={() => { resetStateFor(mode); }}
              className="px-4 py-3 rounded-md bg-transparent border border-cyan-500/20 text-gray-300 font-mono hover:bg-slate-800"
            >
              Reset
            </button>
          </div>

          {error && (
            <div className="mt-3 text-sm text-red-400 font-mono">{error}</div>
          )}
        </form>
      </div>
    </div>
  );
}
