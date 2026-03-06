import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackgroundDecor from "./components/BackgroundDecor";

export default function App() {
  return (
    <div className="relative min-h-screen text-white overflow-hidden">
     <BackgroundDecor />

      {/* Konten utama */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        {/* Outlet akan dirender halaman child (Home / LeakScanner) */}
        <main className="flex-1 relative overflow-hidden">
          <div className="container mx-auto px-6 py-16 relative z-10">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
