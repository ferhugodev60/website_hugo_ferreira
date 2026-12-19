"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

interface SectionHeaderProps {
    title: string;
    /** Fin du titre affichée en vert (ex. « projets ») */
    highlight?: string;
    subtitle?: string;
}

const words = (text?: string) => (text ? text.trim().split(/\s+/) : []);

/*
 * Titre de section, même style que les Offres et le Devis : grand titre, fin en vert,
 * phrase d'accroche, et apparition mot par mot en sortant d'un léger flou.
 */
export default function SectionHeader({ title, highlight, subtitle }: SectionHeaderProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const header = ref.current;
        if (!header || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-word]", {
                yPercent: 70,
                opacity: 0,
                filter: "blur(8px)",
                stagger: 0.06,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: header, start: "top 85%", toggleActions: "play none none none" },
            });
            gsap.from("[data-subtitle]", {
                y: 16,
                opacity: 0,
                duration: 0.8,
                delay: 0.25,
                ease: "power3.out",
                scrollTrigger: { trigger: header, start: "top 85%", toggleActions: "play none none none" },
            });
        }, header);
        return () => ctx.revert();
    }, []);

    const plain = words(title);
    const neon = words(highlight);

    return (
        <div ref={ref} className="mb-14 md:mb-20 text-center">
            <h2 className="mx-auto max-w-3xl text-balance text-3xl md:text-5xl font-bold tracking-tight text-white leading-[1.1]">
                {plain.map((word, i) => (
                    <span key={`t-${i}`} data-word className="inline-block">
                        {word}
                        {i < plain.length - 1 || neon.length > 0 ? "\u00a0" : ""}
                    </span>
                ))}
                {neon.map((word, i) => (
                    <span key={`n-${i}`} data-word className="inline-block text-studio-neon">
                        {word}
                        {i < neon.length - 1 ? "\u00a0" : ""}
                    </span>
                ))}
            </h2>
            {subtitle && (
                <p data-subtitle className="mx-auto mt-5 max-w-xl text-sm md:text-base text-white/60 leading-relaxed">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
