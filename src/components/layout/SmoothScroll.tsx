"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, setLenis } from "@/lib/gsap";

/*
 * Défilement fluide avec Lenis, piloté par le ticker de GSAP pour que
 * les animations ScrollTrigger restent parfaitement calées sur le scroll.
 * Désactivé si l'utilisateur a demandé à limiter les animations.
 */
export default function SmoothScroll() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const lenis = new Lenis({
            autoRaf: false,
            lerp: 0.12,
            smoothWheel: true,
            syncTouch: false, // le tactile reste natif sur mobile
            anchors: true, // les liens #section passent par Lenis
        });
        setLenis(lenis);

        lenis.on("scroll", ScrollTrigger.update);
        const update = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);

        return () => {
            gsap.ticker.remove(update);
            lenis.destroy();
            setLenis(null);
        };
    }, []);

    return null;
}
