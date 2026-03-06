import Header from "./Header";
import Footer from "./Footer";
import MatrixBackground from "./BackgroundDecor";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="relative min-h-screen bg-gray-900 text-white">
      <div className="relative z-10 min-h-screen bg-slate-950/90 flex flex-col">
        <Header />
        <main className="flex-1 relative overflow-hidden">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
