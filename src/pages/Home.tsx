import { Search, BotMessageSquare, Activity, Shield, Send, Eye, EyeOff, LogOut } from "lucide-react";
import { useState } from "react";
import ActionButton from "../components/ActionButton";
//import BssnLogo from '/publlic/logo-bssn.png';
//import PerisaiLogo from '/public/logo-perisai.png';

export default function HomePage() {
 const [isLoggedIn, setIsLoggedIn] = useState(false);
 const [isRegister, setIsRegister] = useState(false);
 const [showPassword, setShowPassword] = useState(false);
 const [username, setUsername] = useState("");
 const [password, setPassword] = useState("");

 const handleLogin = (e: React.FormEvent) => {
  e.preventDefault();
  // Assume username and password are always correct
  setIsLoggedIn(true);
  setUsername("");
  setPassword("");
 };

 const handleLogout = () => {
  setIsLoggedIn(false);
  setIsRegister(false);
  setUsername("");
  setPassword("");
 };

 if (!isLoggedIn) {
  return (
   <div className="container mx-auto px-6 py-16 relative z-10">
    <div className="text-center mb-16">
     <div className="flex justify-center items-center mb-6">
      <h1 className="text-5xl md:text-6xl font-bold text-white font-mono tracking-wider">
       LEAK<span className="text-cyan-400">LENS</span>
      </h1>
     </div>
     <span className="block text-2xl md:text-3xl text-gray-400 mt-[-20px] tracking-widest">
      DETECTION CENTER
     </span>
     <div className="w-24 h-1 bg-gradient-to-r from-cyan-600 to-orange-400 mx-auto mb-8 mt-6"></div>
    </div>

    {/* Login/Register Form */}
    <div className="max-w-md mx-auto">
     <div className="bg-slate-900/50 border border-cyan-500/30 backdrop-blur-sm p-8">
      <h2 className="text-2xl font-bold text-white mb-6 text-center font-mono">
       {isRegister ? "REGISTER" : "LOGIN"}
      </h2>

      <form onSubmit={handleLogin} className="space-y-4">
       {/* Username Input */}
       <div>
        <label className="block text-gray-400 font-mono text-sm mb-2">
         USERNAME
        </label>
        <input
         type="text"
         value={username}
         onChange={(e) => setUsername(e.target.value)}
         placeholder="Enter your username"
         className="w-full px-4 py-2 bg-slate-800/80 border border-cyan-500/30 text-white placeholder-gray-500 font-mono focus:outline-none focus:border-cyan-400 transition"
        />
       </div>

       {/* Password Input */}
       <div>
        <label className="block text-gray-400 font-mono text-sm mb-2">
         PASSWORD
        </label>
        <div className="relative">
         <input
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="w-full px-4 py-2 bg-slate-800/80 border border-cyan-500/30 text-white placeholder-gray-500 font-mono focus:outline-none focus:border-cyan-400 transition"
         />
         <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition"
         >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
         </button>
        </div>
       </div>

       {/* Submit Button */}
       <button
        type="submit"
        className="w-full bg-gradient-to-r from-cyan-600 to-orange-500 hover:from-cyan-500 hover:to-orange-400 text-white font-mono font-bold py-2 px-4 transition duration-300 transform hover:scale-105 mt-6"
       >
        {isRegister ? "CREATE ACCOUNT" : "LOGIN"}
       </button>
      </form>

      {/* Toggle Login/Register */}
      <div className="text-center mt-6">
       <span className="text-gray-400 font-mono text-sm">
        {isRegister ? "Already have an account? " : "Don't have an account? "}
        <button
         onClick={() => setIsRegister(!isRegister)}
         className="text-cyan-400 hover:text-cyan-300 font-bold transition"
        >
         {isRegister ? "LOGIN" : "REGISTER"}
        </button>
       </span>
      </div>
     </div>
    </div>
   </div>
  );
 }

 return (
  <div className="container mx-auto px-6 py-16 relative z-10">
   {/* Welcome section */}
   <div className="text-center mb-16">
    
    {/* JUDUL UTAMA DENGAN LOGO KANAN KIRI */}
    <div className="flex justify-center items-center mb-6">

     <h1 className="text-5xl md:text-6xl font-bold text-white font-mono tracking-wider">
      LEAK<span className="text-cyan-400">LENS</span>
     </h1>

      </div>

    {/* SUB-JUDUL DETECTION CENTER (agar tetap di bawah) */}
    <span className="block text-2xl md:text-3xl text-gray-400 mt-[-20px] tracking-widest">
      DETECTION CENTER
    </span>
    

    <div className="w-24 h-1 bg-gradient-to-r from-cyan-600 to-orange-400 mx-auto mb-8 mt-6"></div>
    <p className="text-gray-400 font-mono text-lg max-w-2xl mx-auto leading-relaxed tracking-wide">
     Leaklens see the leaks before the world does. Protect your data, protect your future.
    </p>
   </div>

   {/* Action buttons */}
   <div className="max-w-4xl mx-auto space-y-6">
    {/* <ActionButton
     icon={Search}
     title="Leak Scanner"
     description="See the breach, before it sees you"
     to="/leak-scanner"
    /> */}

    <ActionButton
     icon={Activity}
     title="Build With Our RAG AI"
     description="Integrate our live leak intelligence directly into your app. Fast, scalable, and always up-to-date."
     to="/api-key-test"
    />

    <ActionButton
     icon={Send}
     title="Don't Miss A Ping"
     description="Ping the bot, get the facts. Instant AI analysis on the latest data breaches."
     href="https://t.me/leaklensbot"
    />

    
    <ActionButton
     icon={BotMessageSquare}
     title="Chatbot: MBOKDe SITI AI"
     description="Turning your breach-related questions into knowledge that strengthens defense"
     to="/mbokdesiti_ai"
    />
    
   </div>

   {/* Status indicator */}
   <div className="fixed bottom-6 right-6 flex items-center space-x-2 bg-slate-900/80 border border-orange-500/30 px-4 py-2 backdrop-blur-sm">
    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
    <span className="text-green-400 font-mono text-xs tracking-wider">
     SYSTEMS ONLINE
    </span>
   </div>

   {/* Logout button */}
   <button
    onClick={handleLogout}
    className="fixed bottom-6 left-6 flex items-center space-x-2 bg-slate-900/80 border border-orange-500/30 hover:border-orange-500/60 px-4 py-2 backdrop-blur-sm transition"
   >
    <LogOut size={18} className="text-orange-400" />
    <span className="text-orange-400 font-mono text-xs tracking-wider">
     LOGOUT
    </span>
   </button>
  </div>
 );
}