import type { ReactNode } from "react";

/*
 * Ordinateur portable dessiné en CSS (sans image ni librairie) : un écran avec sa bordure
 * et sa caméra, posé sur une base gris sidéral avec l'encoche d'ouverture.
 * Les attributs data-laptop-* servent à animer l'ouverture de l'écran avec GSAP.
 */
export default function LaptopMockup({ children }: { children: ReactNode }) {
    return (
        <div data-laptop className="relative mx-auto w-full [perspective:2400px]">
            {/* Écran */}
            <div
                data-laptop-lid
                className="relative mx-auto w-[86%] origin-bottom rounded-t-[clamp(1rem,2.6vw,1.9rem)] border border-white/15 bg-[#0b0b0c] p-[1.6%] pb-[2.4%] shadow-[0_0_0_1px_rgba(0,0,0,0.6)] [transform-style:preserve-3d]"
            >
                {/* Caméra */}
                <span aria-hidden="true" className="absolute left-1/2 top-[0.55%] h-[0.7%] min-h-1 w-[0.7%] min-w-1 -translate-x-1/2 rounded-full bg-white/15" />
                <div className="relative aspect-[16/10] overflow-hidden rounded-[clamp(0.35rem,1.1vw,0.85rem)] bg-[#111311]">{children}</div>
            </div>

            {/* Base */}
            <div
                aria-hidden="true"
                className="relative h-[clamp(0.6rem,1.6vw,1.1rem)] w-full rounded-b-[clamp(0.6rem,1.6vw,1.25rem)] rounded-t-[3px] bg-gradient-to-b from-[#4a4b4f] via-[#2c2d30] to-[#151517] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
            >
                {/* Encoche d'ouverture */}
                <span className="absolute left-1/2 top-0 h-[45%] w-[14%] -translate-x-1/2 rounded-b-lg bg-gradient-to-b from-[#1b1c1e] to-[#2a2b2e]" />
            </div>
        </div>
    );
}
