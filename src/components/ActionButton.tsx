import React from "react";
import { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface ActionButtonProps {
  icon: LucideIcon;
  title: string;
  description: string;
  to?: string;   // untuk route internal
  href?: string; // untuk link eksternal
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon: Icon,
  title,
  description,
  to,
  href,
}) => {
  const content = (
    <>
      {/* Border dasar */}
      <div className="absolute inset-0 rounded-lg border border-cyan-500/40"></div>

      {/* Border glow saat hover */}
      <div className="absolute inset-0 rounded-lg border border-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-cyan-500 via-orange-500 to-cyan-500 blur-[2px]"></div>

      {/* Isi card */}
      <div className="relative bg-slate-900 rounded-lg px-6 py-6 flex items-center space-x-6">
        {/* Icon */}
        <div className="bg-orange-600/20 p-4 rounded-md border border-orange-500/50 group-hover:border-orange-400 transition-colors duration-300">
          <Icon className="w-8 h-8 text-orange-400 group-hover:text-orange-300" />
        </div>

        {/* Text */}
        <div className="flex-1">
          <h3 className="text-xl font-bold text-orange-200 font-mono tracking-wide">
            {title}
          </h3>
          <p className="text-gray-400 font-mono text-sm mt-1 tracking-wide">
            {description}
          </p>
        </div>

        {/* Arrow */}
        <div className="text-orange-400 font-mono text-2xl group-hover:translate-x-2 transition-transform duration-300">
          &gt;
        </div>
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="group relative block cursor-pointer transform transition-all duration-300 hover:scale-[1.02] mb-6"
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block cursor-pointer transform transition-all duration-300 hover:scale-[1.02] mb-6"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="group relative block cursor-pointer mb-6">
      {content}
    </div>
  );
};

export default ActionButton;
