
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import AuthProvider from "@/components/auth/AuthProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartProvider from "@/components/cart/CartProvider";

import WishlistProvider from "@/components/wishlist/WishlistProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000"
  ),

  title: {
    default: "Olive Handprints",

    template: "%s | Olive Handprints",
  },

  description:
    "Explore the Olive Handprints collection of handcrafted and handprinted products.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Header />

              <div className="flex-1">
                {children}
              </div>

              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>

      </body>
    </html>
  );
}