"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import InteractiveDots from "@/components/ui/interactive-dots";

export default function MaintenanceBanner() {
    const sectionRef = useRef<HTMLElement>(null);

    // Apparition douce du texte quand la bannière arrive à l'écran
    useEffect(() => {
        const section = sectionRef.current;
        if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-reveal]", {
                y: 24,
                opacity: 0,
                stagger: 0.1,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: { trigger: section, start: "top 75%", toggleActions: "play none none none" },
            });
        }, section);
        return () => ctx.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="maintenance"
            aria-labelledby="maintenance-title"
            className="relative w-full overflow-hidden bg-[#050505]"
        >
            {/* Fond noir, un peu plus profond que la page */}
            <div aria-hidden="true" className="absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_90%_at_80%_50%,rgba(57,255,20,0.06),transparent_70%)]" />
                {/* Grille de points qui s'allume autour de la souris */}
                <InteractiveDots />
                {/* Voile à gauche pour la lisibilité du texte */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/70 via-transparent to-transparent" />
            </div>

            {/* Filets néon en haut et en bas de la bande */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-studio-neon/70 shadow-[0_0_24px_2px_rgba(57,255,20,0.55)]" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-studio-neon/70 shadow-[0_0_24px_2px_rgba(57,255,20,0.55)]" />

            <div className="relative mx-auto max-w-6xl px-6 py-20 md:py-28">
                <div className="mx-auto max-w-xl text-center md:mx-0 md:text-left">
                    <h2
                        id="maintenance-title"
                        data-reveal
                        className="text-balance text-3xl md:text-5xl font-semibold leading-[1.05] tracking-tight text-white"
                    >
                        Votre site entretenu, même après sa mise en ligne
                    </h2>
                    <p data-reveal className="mt-5 text-sm md:text-base leading-relaxed text-white/80">
                        Mises à jour, surveillance, petites modifications et corrections : 45 € par mois, sans
                        engagement. Le premier mois est offert.
                    </p>
                    <a
                        data-reveal
                        href="#contact"
                        className="group mt-8 flex w-full items-center justify-center gap-2 rounded-full md:inline-flex md:w-auto bg-studio-neon px-6 py-3 text-sm font-semibold text-black shadow-[0_0_30px_rgba(57,255,20,0.35)] transition-[background-color,box-shadow] hover:bg-white hover:shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                    >
                        En parler pendant l&apos;appel
                        <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                    </a>
                </div>
            </div>
        </section>
    );
}
