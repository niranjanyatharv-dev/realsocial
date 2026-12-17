import type { Metadata } from "next";
import "./globals.css";
import "../index.css";
import { AuthProvider } from "../contexts/AuthContext";
import { TopNav } from "../components/layout/TopNav";

export const metadata: Metadata = {
  title: "RealSocial",
  description: "Social Real Estate & Automotive Marketplace",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900 m-0">
        <AuthProvider>
          <div className="app-layout">
            <TopNav />
            <main className="main-content">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
