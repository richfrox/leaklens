import React from "react";
import { Home, Search, Info, BookOpenText } from "lucide-react";
import { Link } from "react-router-dom";

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900 border-b-2 border-cyan-400 relative overflow-hidden">
      {/* Cyber circuit pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full relative">
          {/* Circuit lines */}
          <div className="absolute top-4 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-400 to-transparent"></div>
          <div className="absolute top-8 left-1/4 w-1/2 h-px bg-gradient-to-r from-orange-400 to-red-400"></div>
          <div className="absolute bottom-4 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-400 to-transparent"></div>
          {/* Circuit nodes */}
          <div className="absolute top-3 left-1/3 w-2 h-2 bg-orange-400 rounded-full"></div>
          <div className="absolute top-7 right-1/4 w-2 h-2 bg-orange-400 rounded-full"></div>
          <div className="absolute bottom-3 left-2/3 w-2 h-2 bg-orange-400 rounded-full"></div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-4 relative z-10">
        <div className="flex items-center justify-between">
          {/* Logo + Title */}
          <div className="flex items-center">
                 
     {/* Logo/Ikon Kiri */}
     {/* <div className="h-10 hidden md:inline">
      <img 
                src="logo-bssn.png" 
                alt="BssnLogo " 
                className="w-full h-full object-contain" 
            />
     </div> */}
            <div className="relative w-12 h-12">
              <img
                src="/image.png"
                alt="LeakLens Logo"
                className="w-12 h-12 object-contain"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-400 rounded-full animate-pulse"></div>
            </div>
            <h1 className="text-2xl font-bold text-white font-mono tracking-wider">
              LEAK<span className="text-orange-400">LENS</span>
            </h1>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="text-gray-300 hover:text-orange-400 transition-colors duration-200 font-mono text-sm tracking-wide flex items-center space-x-1"
            >
              <Home className="w-4 h-4" />
              <span>HOME</span>
            </Link>
            <Link
              to="/about"
              className="text-gray-300 hover:text-orange-400 transition-colors duration-200 font-mono text-sm tracking-wide flex items-center space-x-1"
            >
              <Info className="w-4 h-4" />
              <span>ABOUT</span>
            </Link>
            <Link
              to="https://leaklens.gitbook.io/leaklens-docs"
              className="bg-orange-600 hover:bg-orange-500 px-4 py-2 text-white font-mono text-sm tracking-wide 
                        transition-all duration-200 border-2 border-orange-400 hover:border-orange-300 
                        cursor-pointer flex items-center space-x-2"
            >
              <BookOpenText className="w-4 h-4" />
              <span>Documentation</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
