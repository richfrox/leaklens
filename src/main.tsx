import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Home from "./pages/Home";
import LeakScanner from "./pages/LeakScanner";
import About from "./pages/About";   // 👈 import halaman baru
import Login from "./pages/Login";
import Chatbot from "./pages/Chatbot";
import ApiKeyTest from "./pages/ApiKeyTest";

// import Notif from "./pages/Notif";
import "./index.css";

const container = document.getElementById("root")!;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="leak-scanner" element={<LeakScanner />} />
          <Route path="about" element={<About />} /> {/* 👈 tambah route About */}
          <Route path="mbokdesiti_ai" element={<Chatbot />} /> {/* <-- Tambahin ini */}
          <Route path="api-key-test" element={<ApiKeyTest />} /> {/* <-- Test API Key Modal */}
  
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
