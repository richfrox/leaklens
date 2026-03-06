// src/components/BackgroundDecor.tsx
import React from "react";

export default function BackgroundDecor() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      {/* Gradient animasi utama */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-700/30 via-orange-600/30 to-cyan-700/30 bg-[length:200%_200%] animate-gradient-x"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-black opacity-95"></div>

      {/* Lingkaran blur cyan */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-cyan-500/30 rounded-full blur-3xl"></div>

      {/* Lingkaran blur orange */}
      <div className="absolute bottom-32 right-24 w-[28rem] h-[28rem] bg-orange-500/30 rounded-full blur-3xl"></div>

      {/* Titik node bercahaya */}
      <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-cyan-400 rounded-full blur-sm animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/3 w-3 h-3 bg-orange-400 rounded-full blur-sm animate-pulse"></div>
    </div>
  );
}
