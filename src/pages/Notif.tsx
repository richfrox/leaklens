import React from "react";

const Notif: React.FC = () => {
  return (
    <div className="min-h-24 text-white px-6 py-16">
      <div className="container mx-auto max-w-4xl">
        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-center font-mono mb-12">
          <span className="text-cyan-400">Multi-Platform</span> Notifications
        </h1>

        <div className="grid gap-8">
          {/* Telegram */}
          <a
            href="https://t.me/+qrpj9yMn56IwOTZl" // ganti dengan link bot kamu
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-6 bg-slate-900 border border-cyan-500/40 rounded-lg p-6 hover:border-orange-400/50 hover:scale-[1.02] transform transition-all"
          >
            <div className="bg-cyan-600/20 p-4 rounded-full flex items-center justify-center">
              <img
                src="/telegram.png"
                alt="Telegram Logo"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-orange-200 font-mono tracking-wide">
                Telegram Bot
              </h2>
              <p className="text-gray-400 font-mono text-sm mt-1">
                Dapatkan notifikasi instan melalui bot Telegram resmi.
              </p>
            </div>
          </a>

          {/* Discord */}
          <a
            href="https://discord.gg/xkpmsPKn" // ganti dengan link Discord kamu
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-6 bg-slate-900 border border-cyan-500/40 rounded-lg p-6 hover:border-orange-400/50 hover:scale-[1.02] transform transition-all"
          >
            <div className="bg-indigo-600/20 p-4 rounded-full flex items-center justify-center">
              <img
                src="/discord.png"
                alt="Discord Logo"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-orange-200 font-mono tracking-wide">
                Discord Channel
              </h2>
              <p className="text-gray-400 font-mono text-sm mt-1">
                Bergabung dengan server Discord untuk update & peringatan real-time.
              </p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Notif;
