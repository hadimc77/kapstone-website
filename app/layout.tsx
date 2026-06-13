import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Kapstone Tours & Travels | Your Gateway to the World",
  description:
    "Book flights, visas, hotels, Umrah packages, and custom international tours with Kapstone Tours & Travels.",
  keywords: [
    "Kapstone Tours",
    "travel booking",
    "flight booking",
    "visa assistance",
    "Umrah packages",
    "UAE travel tech"
  ],
  openGraph: {
    title: "Kapstone Tours & Travels",
    description: "Flights, tours, visa, hotels, Umrah, and custom travel planning.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#081120",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${spaceGrotesk.variable}`}>
      <head>
        <script
          {...({
            nowprocket: "",
            "data-noptimize": "1",
            "data-cfasync": "false",
            "data-wpfc-render": "false",
            "seraph-accel-crit": "1",
            "data-no-defer": "1"
          } as React.ScriptHTMLAttributes<HTMLScriptElement>)}
          dangerouslySetInnerHTML={{
            __html: `(function () {
    var script = document.createElement("script");
    script.async = 1;
    script.src = 'https://tpembars.com/NTMyMTU1.js?t=532155';
    document.head.appendChild(script);
})();`
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
