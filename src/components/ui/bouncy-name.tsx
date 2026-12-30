"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { gsap } from "@/lib/gsap";

const RISE_DURATION = 0.28;

/*
 * Texte dont chaque lettre remonte au passage de la souris, puis retombe en rebondissant.
 * La zone de survol (span extérieur) reste fixe : seule la lettre à l'intérieur bouge,
 * sinon elle s'échapperait de sous le curseur et l'animation tremblerait.
 */
export default function BouncyName({ text }: { text: string }) {
    const rootRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const letters = rootRef.current?.querySelectorAll("[data-letter]");
        return () => {
            if (letters) gsap.killTweensOf(letters);
        };
    }, []);

    const onEnter = (event: PointerEvent<HTMLSpanElement>) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const letter = event.currentTarget.firstElementChild;
        // La montée va toujours au bout, même si la souris traverse la lettre très vite
        gsap.to(letter, {
            yPercent: -18,
            duration: RISE_DURATION,
            ease: "back.out(2.5)",
            overwrite: true,
        });
        event.currentTarget.dataset.enteredAt = String(performance.now());
    };

    const onLeave = (event: PointerEvent<HTMLSpanElement>) => {
        const { enteredAt } = event.currentTarget.dataset;
        if (!enteredAt) return;
        const elapsed = (performance.now() - Number(enteredAt)) / 1000;
        gsap.to(event.currentTarget.firstElementChild, {
            yPercent: 0,
            duration: 1.1,
            delay: Math.max(0, RISE_DURATION - elapsed),
            ease: "elastic.out(1, 0.4)",
            overwrite: "auto",
        });
    };

    return (
        <span ref={rootRef}>
            {Array.from(text).map((char, index) =>
                char === " " ? (
                    " "
                ) : (
                    <span key={index} onPointerEnter={onEnter} onPointerLeave={onLeave} className="pointer-events-auto inline-block">
                        <span data-letter className="inline-block will-change-transform">
                            {char}
                        </span>
                    </span>
                ),
            )}
        </span>
    );
}
