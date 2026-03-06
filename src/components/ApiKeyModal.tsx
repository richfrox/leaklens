import { Copy, X, RefreshCw, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateNewKey = () => {
    // Generate random API key
    const newKey = `sk_live_${Math.random().toString(36).substring(2, 26)}`;
    setApiKey(newKey);
  };

  if (!isOpen) return null;

  const maskedKey = showKey ? apiKey : apiKey.substring(0, 8) + "*".repeat(apiKey.length - 16) + apiKey.substring(apiKey.length - 8);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-900/95 border border-cyan-500/30 backdrop-blur-sm rounded-lg p-8 w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white font-mono">GENERATE API KEY</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-cyan-400 transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-cyan-500/0 via-cyan-500/30 to-cyan-500/0 mb-6"></div>

        {/* API Key Display */}
        <div className="mb-6">
          <label className="block text-gray-400 font-mono text-sm mb-3 tracking-wide">
            YOUR API KEY
          </label>
          <div className="relative bg-slate-800/50 border border-cyan-500/20 rounded p-4">
            <div className="font-mono text-sm text-cyan-400 break-all pr-10">
              {maskedKey}
            </div>
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition"
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Warning Message */}
        <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3 mb-6">
          <p className="text-orange-400 font-mono text-xs leading-relaxed">
            ⚠️ Keep this key secret. Don't share it publicly or commit it to version control.
          </p>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          {/* Copy Button */}
          <button
            onClick={handleCopyApiKey}
            className="w-full bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-mono font-bold py-2 px-4 rounded transition duration-300 flex items-center justify-center space-x-2 group"
          >
            <Copy size={18} className="group-hover:scale-110 transition" />
            <span>{copied ? "COPIED!" : "COPY API KEY"}</span>
          </button>

          {/* Generate New Key Button */}
          <button
            onClick={handleGenerateNewKey}
            className="w-full bg-gradient-to-r from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 text-gray-300 hover:text-white font-mono font-bold py-2 px-4 rounded transition duration-300 flex items-center justify-center space-x-2 group"
          >
            <RefreshCw size={18} className="group-hover:rotate-180 transition duration-300" />
            <span>GENERATE NEW KEY</span>
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="w-full bg-transparent border border-orange-500/30 hover:border-orange-500/60 text-orange-400 hover:text-orange-300 font-mono font-bold py-2 px-4 rounded transition duration-300"
          >
            CLOSE
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-6 pt-4 border-t border-cyan-500/10">
          <p className="text-gray-500 font-mono text-xs text-center leading-relaxed">
            Need help? Check out our <span className="text-cyan-400 cursor-pointer hover:underline">documentation</span>
          </p>
        </div>
      </div>
    </div>
  );
}
