import { useState } from "react";
import ApiKeyModal from "../components/ApiKeyModal";

export default function ApiKeyTest() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="container mx-auto px-6 py-16 relative z-10">
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-6xl font-bold text-white font-mono tracking-wider mb-6">
          API KEY <span className="text-cyan-400">GENERATOR</span>
        </h1>
        <p className="text-gray-400 font-mono text-lg max-w-2xl mx-auto">
          Test halaman untuk popup generate API key
        </p>
      </div>

      {/* Button Demo */}
      <div className="max-w-md mx-auto">
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full bg-gradient-to-r from-cyan-600 to-orange-500 hover:from-cyan-500 hover:to-orange-400 text-white font-mono font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105"
        >
          OPEN API KEY MODAL
        </button>
      </div>

      {/* Modal Component */}
      <ApiKeyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
