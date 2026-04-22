"use client";

import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import LoginForm from "@/components/auth/LoginForm";
import { Loader2, ShieldCheck } from "lucide-react";

const backgroundImages = [
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1920&auto=format&fit=crop", // Hôtel de luxe extérieur
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1920&auto=format&fit=crop", // Lobby / Réception
  "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=1920&auto=format&fit=crop", // Restaurant gastronomique luxe (New)
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1920&auto=format&fit=crop", // Piscine / Spa
];

const LoginPage = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#0f172a] overflow-hidden">
      {/* Left Side: Animated Background & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden">
        {backgroundImages.map((src, index) => (
          <div
            key={src}
            className={cn(
              "absolute inset-0 transition-all duration-1000 scale-105",
              index === currentImageIndex ? "opacity-100 translate-x-0 scale-110" : "opacity-0 translate-x-12 scale-100"
            )}
          >
            <Image
              src={src}
              alt="Background"
              fill
              className="object-cover"
              priority={index < 2}
              sizes="50vw"
            />
          </div>
        ))}

        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a]/80 via-transparent to-[#0f172a]/60 z-0" />
        <div className="absolute inset-0 bg-[#0f172a]/30 z-0" />

        {/* Brand Content */}
        <div className="relative z-10 max-w-lg text-center flex flex-col items-center">
          <div className="mb-12 animate-in zoom-in duration-1000">
            <div className="relative inline-block">
               {/* Multi-color Ring */}
               <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#71de00] via-[#00d3fa] to-[#ff4900] opacity-30 blur-xl animate-spin-slow" />
               <div className="relative h-24 w-24 rounded-2xl bg-white shadow-2xl flex items-center justify-center">
                  <Image 
                    src="/images/logos/logo.png?v=2" 
                    alt="Logo" 
                    width={80} 
                    height={80} 
                    className="object-contain"
                    style={{ width: 'auto', height: 'auto' }}
                  />
               </div>
            </div>
          </div>
          
          <div className="mb-8">
            <h1 className="text-5xl font-black tracking-tighter text-white drop-shadow-lg">
              <span className="text-[#ff4900]">HÔTELIX</span> <span className="text-[#00d3fa]">ERP</span>
            </h1>
            <p className="text-white/80 font-bold mt-2 text-sm uppercase tracking-[0.3em]">Excellence & Prestige</p>
          </div>

          <p className="text-xl text-white font-medium leading-relaxed mb-12 drop-shadow-md">
            L&apos;excellence opérationnelle pour votre établissement hôtelier.
          </p>
          
          <div className="grid grid-cols-3 gap-8">
            <div className="flex flex-col items-center gap-2">
               <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all hover:bg-white/20">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#71de00] shadow-[0_0_12px_#71de00]" />
               </div>
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] drop-shadow-sm">Réception</span>
            </div>
            <div className="flex flex-col items-center gap-2">
               <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all hover:bg-white/20">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#00d3fa] shadow-[0_0_12px_#00d3fa]" />
               </div>
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] drop-shadow-sm">Restaurant</span>
            </div>
            <div className="flex flex-col items-center gap-2">
               <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center transition-all hover:bg-white/20">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff4900] shadow-[0_0_12px_#ff4900]" />
               </div>
               <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] drop-shadow-sm">Stocks</span>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {backgroundImages.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-1 rounded-full transition-all duration-500",
                i === currentImageIndex ? "w-8 bg-[#00d3fa]" : "w-2 bg-white/30"
              )} 
            />
          ))}
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-white relative">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-right-8 duration-700">
          {/* Mobile Logo Area */}
          <div className="lg:hidden flex flex-col items-center justify-center mb-12">
             <div className="relative h-20 w-48 flex items-center justify-center mb-4">
                <Image 
                  src="/images/logos/logo.png?v=2" 
                  alt="Logo" 
                  fill
                  sizes="192px"
                  className="object-contain"
                />
             </div>
             <h1 className="text-3xl font-black tracking-tighter text-slate-900">
               <span className="text-[#ff4900]">HÔTELIX</span> <span className="text-[#00d3fa]">ERP</span>
             </h1>
          </div>

          <div className="mb-10 text-center lg:text-left hidden lg:block">
            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tighter mb-4">
              <span className="text-[#ff4900]">HÔTELIX</span> <span className="text-[#00d3fa]">ERP</span>
            </h1>
            <p className="text-slate-500 text-lg font-medium leading-relaxed">
              L&apos;excellence opérationnelle pour votre établissement hôtelier.
            </p>
          </div>

          <Suspense fallback={
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-[#00d3fa]" />
              <p className="text-slate-400 text-sm font-medium">Chargement du portail...</p>
            </div>
          }>
            <LoginForm />
          </Suspense>

          <div className="mt-16 text-center">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-6">
                <ShieldCheck className="w-4 h-4 text-[#71de00]" />
                Système de sécurité certifié
             </div>
             <p className="text-xs text-slate-400 font-medium">
               © {new Date().getFullYear()} HÔTELIX ERP. Tous droits réservés.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
