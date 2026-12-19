import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

// Point d'entrée unique pour GSAP : le plugin n'est enregistré qu'une fois, côté navigateur
if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

// Instance Lenis partagée (null si l'utilisateur limite les animations ou côté serveur)
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
    lenis = instance;
}

export function getLenis() {
    return lenis;
}

// Défile vers une section : passe par Lenis quand il est actif, sinon par le navigateur
export function scrollToSection(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) {
        lenis.scrollTo(target, { offset: 0 });
        return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

export { gsap, ScrollTrigger };
