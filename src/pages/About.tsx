import React from "react";
import { Shield, Cpu, Share2, Activity } from "lucide-react";

const About: React.FC = () => {
  return (
    <div className="text-center space-y-12">
      {/* Title */}
      <div>
        <h1 className="text-5xl md:text-6xl font-bold font-mono tracking-wider text-white mb-6">
          ABOUT <span className="text-orange-400">LEAKLENS</span>
        </h1>
        <div className="w-32 h-1 bg-gradient-to-r from-cyan-600 to-orange-400 mx-auto mb-8"></div>
        <p className="text-gray-300 font-mono text-sm max-w-3xl mx-auto leading-relaxed">
          LeakLens is the first all-in-one threat intelligence lifecycle, 
          AI-driven security companion designed to protect organizations and individuals 
          from compromised servers, exposed credentials, and sensitive data leaks. 
          Built with next-generation threat intelligence, LeakLens doesn’t just detect breaches, 
          it analyzes, and mitigates them.
        </p>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <div className="group relative bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 p-6">
          <Shield className="w-10 h-10 text-orange-400 mb-4 mx-auto" />
          <h3 className="text-xl font-bold text-white font-mono mb-2">AI-driven & Automated</h3>
          <p className="text-gray-400 font-mono text-sm">
            Detect compromises and anomalies in real time with the power of AI.
          </p>
        </div>
        
        <div className="group relative bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 p-6">
          <Share2 className="w-10 h-10 text-orange-400 mb-4 mx-auto" />
          <h3 className="text-xl font-bold text-white font-mono mb-2">CTI Integration & Sharing</h3>
          <p className="text-gray-400 font-mono text-sm">
            Seamlessly integrate and share Cyber Threat Intelligence across platforms.
          </p>
        </div>
        
        <div className="group relative bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 p-6">
          <Cpu className="w-10 h-10 text-orange-400 mb-4 mx-auto" />
          <h3 className="text-xl font-bold text-white font-mono mb-2">Human & Machine Intelligence</h3>
          <p className="text-gray-400 font-mono text-sm">
            Combine machine-to-human and machine-to-machine operation in one powerful platform.
          </p>
        </div>
        
        <div className="group relative bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 p-6">
          <Activity className="w-10 h-10 text-orange-400 mb-4 mx-auto" />
          <h3 className="text-xl font-bold text-white font-mono mb-2">Full Threat Lifecycle</h3>
          <p className="text-gray-400 font-mono text-sm">
            Detect, analyze, mitigate, and disseminate threats — all in one lifecycle.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
