import type { Metadata } from "next";
import { Schibsted_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";
import LightPillar from "@/components/LightPillar" 
import NavBar from "@/components/NavBar";


const SchibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

const MartianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevEvent",
  description: "The Hub for Every Dev Event you Mustn't Miss",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
  className={`${SchibstedGrotesk.variable} ${MartianMono.variable} min-h-screen antialiased`}
  style={{ backgroundColor: '#0a0a0a' }}
>

<NavBar/>
 <div className="absolute inset-0 top-0 z-[-1] min-h-screen">
   

  <LightPillar
    topColor="#5327FF"
    bottomColor="#FF9FFC"
    intensity={1}
    rotationSpeed={0.3}
    glowAmount={0.002}
    pillarWidth={3}
    pillarHeight={0.4}
    noiseIntensity={0.5}
    pillarRotation={25}
    interactive={false}
    mixBlendMode="screen"
    quality="high"
/>
 </div>

<main>
  {children}
</main> 
        
      </body>
    </html>
  );
}
