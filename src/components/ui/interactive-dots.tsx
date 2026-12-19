"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/*
 * Fond interactif : une grille de points discrète qui s'allume en vert autour de la souris.
 * La position suit la souris avec un léger retard (gsap.quickTo) pour un mouvement fluide.
 * Sur écran tactile, le halo se promène tout seul. Rien ne bouge si l'utilisateur limite les animations.
 */

const GAP = 24; // espace entre les points, en px
const RADIUS = 200; // rayon d'influence autour du curseur
const NEON = [57, 255, 20];

export default function InteractiveDots({ className = "" }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const area = canvas?.parentElement;
        const context = canvas?.getContext("2d");
        if (!canvas || !area || !context) return;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

        let width = 0;
        let height = 0;
        const pointer = { x: -9999, y: -9999, strength: 0 };

        const draw = () => {
            context.clearRect(0, 0, width, height);

            // Halo doux sous les points
            if (pointer.strength > 0.01) {
                const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, RADIUS * 1.6);
                glow.addColorStop(0, `rgba(57,255,20,${0.14 * pointer.strength})`);
                glow.addColorStop(1, "rgba(57,255,20,0)");
                context.fillStyle = glow;
                context.fillRect(0, 0, width, height);
            }

            for (let x = GAP / 2; x < width; x += GAP) {
                for (let y = GAP / 2; y < height; y += GAP) {
                    const distance = Math.hypot(x - pointer.x, y - pointer.y);
                    const near = Math.max(0, 1 - distance / RADIUS) * pointer.strength;
                    const eased = near * near * (3 - 2 * near); // transition adoucie
                    // Points toujours verts : discrets au repos, lumineux près du curseur
                    context.fillStyle = `rgba(${NEON[0]},${NEON[1]},${NEON[2]},${0.28 + eased * 0.72})`;
                    context.beginPath();
                    context.arc(x, y, 1.3 + eased * 1.7, 0, Math.PI * 2);
                    context.fill();
                }
            }
        };

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = area.clientWidth;
            height = area.clientHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            draw();
        };

        const observer = new ResizeObserver(resize);
        observer.observe(area);
        resize();

        if (reduce) return () => observer.disconnect();

        // On ne redessine que lorsque le fond est à l'écran
        let visible = false;
        const visibility = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
        });
        visibility.observe(area);
        const render = () => {
            if (visible) draw();
        };
        gsap.ticker.add(render);

        const xTo = gsap.quickTo(pointer, "x", { duration: 0.6, ease: "power3.out" });
        const yTo = gsap.quickTo(pointer, "y", { duration: 0.6, ease: "power3.out" });
        let wander: gsap.core.Timeline | null = null;
        const cleanups: (() => void)[] = [];

        if (canHover) {
            // Le contenu passe au-dessus du fond : on écoute la souris sur toute la section
            const target = area.closest("section") ?? area;
            const onMove = (event: PointerEvent) => {
                const rect = area.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                // Première entrée : le halo apparaît sous le curseur, sans traverser l'écran
                if (pointer.strength < 0.05) {
                    pointer.x = x;
                    pointer.y = y;
                }
                xTo(x);
                yTo(y);
                gsap.to(pointer, { strength: 1, duration: 0.4, overwrite: "auto" });
            };
            const onLeave = () => gsap.to(pointer, { strength: 0, duration: 0.8, ease: "power2.out", overwrite: "auto" });
            target.addEventListener("pointermove", onMove);
            target.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
                target.removeEventListener("pointermove", onMove);
                target.removeEventListener("pointerleave", onLeave);
            });
        } else {
            // Écran tactile : le halo se promène lentement
            pointer.strength = 0.85;
            pointer.x = width * 0.7;
            pointer.y = height * 0.4;
            wander = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", duration: 4 } });
            wander
                .to(pointer, { x: () => width * 0.25, y: () => height * 0.7 })
                .to(pointer, { x: () => width * 0.8, y: () => height * 0.75 })
                .to(pointer, { x: () => width * 0.5, y: () => height * 0.2 });
        }

        return () => {
            observer.disconnect();
            visibility.disconnect();
            gsap.ticker.remove(render);
            gsap.killTweensOf(pointer);
            wander?.kill();
            cleanups.forEach((cleanup) => cleanup());
        };
    }, []);

    return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />;
}
