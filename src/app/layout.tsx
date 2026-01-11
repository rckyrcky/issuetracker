import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "../styles/globals.css";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/app/provider";
import { EnvObject } from "@/lib/utils/env";

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IssueTracker",
  description: "Tracks your issue effortlessly",
};

const appStatus = EnvObject.appStatus;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const year = new Date().getFullYear();

  return (
    <html lang="en">
      <body
        className={`${poppins.className} antialiased max-w-[576px] mx-auto`}
      >
        <Toaster position="top-center"></Toaster>
        <QueryProvider appStatus={appStatus}>
          <main className="min-h-dvh p-4">{children}</main>
        </QueryProvider>
        <footer className="text-xs text-center pb-4">
          <p>
            &copy; 2023 - {year} by ricky |{" "}
            <a className="hover:underline" target="_blank" href="https://ricky.rf.gd">
              ricky.rf.gd
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
