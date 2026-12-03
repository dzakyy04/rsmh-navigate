import type { Metadata } from "next";
import "./globals.css";
import { NavigationProvider } from "@/context/NavigationContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "RSMH NAVIGATE — Sistem Navigasi 3D Dalam Gedung Rumah Sakit",
  description:
    "Prototype sistem navigasi indoor 3D untuk membantu pasien dan pengunjung menemukan lokasi pelayanan rumah sakit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <NavigationProvider>
          <AppShell>{children}</AppShell>
        </NavigationProvider>
      </body>
    </html>
  );
}
