import type { Metadata } from "next";
import "./globals.css";
import { BoardProvider } from "@/context/BoardContext";
import Header from "@/components/Header";
import Dock from "@/components/Dock";
import SystemModals from "@/components/SystemModals";
import AuthModal from "@/components/AuthModal";
import CreateWallModal from "@/components/CreateWallModal";

export const metadata: Metadata = {
  title: "Project Wall",
  description: "A digital workspace for your thoughts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <BoardProvider>
          {/* Permanent Desktop Environment */}
          <div className="desktop-bg" />
          <Header />
          
          <main className="desktop-main">
            <div className="content-wrapper">
              {children}
            </div>
          </main>
          
          <Dock />
          <SystemModals />
          <AuthModal />
          <CreateWallModal />
        </BoardProvider>
      </body>
    </html>
  );
}
