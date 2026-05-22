import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Flow FM",
  description: "창고 FM 출고 작업 콘솔",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full">
        <StoreProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Topbar />
              <main className="flex-1 p-6 max-w-[1400px] w-full">{children}</main>
            </div>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
