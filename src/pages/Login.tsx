import React from "react";

const Login: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md bg-slate-900 border border-cyan-500/40 rounded-lg shadow-lg p-8 relative">
        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-white font-mono mb-8">
          LOGIN TO <span className="text-orange-400">LEAKLENS</span>
        </h1>

        {/* Form */}
        <form className="space-y-6">
          {/* Email */}
          <div>
            <label className="block text-left text-gray-300 font-mono text-sm mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-2 bg-slate-800 border border-cyan-500/40 rounded-md text-white font-mono 
                         focus:border-orange-400 focus:ring focus:ring-orange-400/30 outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-left text-gray-300 font-mono text-sm mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-2 bg-slate-800 border border-cyan-500/40 rounded-md text-white font-mono 
                         focus:border-orange-400 focus:ring focus:ring-orange-400/30 outline-none"
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-cyan-600 to-orange-500 text-white font-mono py-2 rounded-md 
                       border border-cyan-500/40 hover:scale-[1.02] transform transition"
          >
            Login
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-gray-400 font-mono text-sm mt-6">
          Don’t have an account?{" "}
          <a href="#" className="text-orange-400 hover:underline">
            Register
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
