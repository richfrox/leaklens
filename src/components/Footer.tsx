import React from 'react';
import { Github, Twitter, Mail, Code } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 border-t-2 border-cyan-400 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0">
        <div className="w-full h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent"></div>
      </div>
      
      <div className="container mx-auto px-6 py-8 relative z-10 text-center">
        <p className="text-gray-500 text-sm font-mono">
            © 2026 LEAKLENS PORTAL. ALL RIGHTS RESERVED.
          </p>
      </div>
    </footer>
  );
};

export default Footer;