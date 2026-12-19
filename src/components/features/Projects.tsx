"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { projects } from "@/data/projects";
import { useUIStore } from "@/store/useUIStore";
import SectionHeader from "@/components/ui/section-header";
import { gsap, ScrollTrigger, getLenis, scrollToSection } from "@/lib/gsap";

/*
 * Desktop : la section reste fixée à l'écran (pin) pendant que le scroll vertical fait glisser
 * la rangée de projets vers la gauche. Une courte pause à la fin laisse le temps de lire
 * « Vous voulez être le prochain ? » avant que la page reprenne son défilement.
 * Mobile : liste verticale classique. Si l'utilisateur limite les animations sur desktop,
 * la rangée devient un carrousel qu'on fait défiler au trackpad.
 */

// Part du scroll gardée en pause à la fin, une fois la rangée arrivée au bout
const END_HOLD = 0.25;

export default function Projects() {
    const { openModal } = useUIStore();
    const sectionRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<ScrollTrigger | null>(null);

    useEffect(() => {
        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        const mm = gsap.matchMedia();

        mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
            // Distance à parcourir : ce qui dépasse à droite de l'écran
            const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);

            const timeline = gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    // Section centrée à l'écran pendant le défilement (en haut si elle est plus haute que l'écran)
                    start: () => (section.offsetHeight < window.innerHeight ? "center center" : "top top"),
                    end: () => `+=${distance() * (1 + END_HOLD)}`,
                    pin: true,
                    scrub: 0.4,
                    invalidateOnRefresh: true,
                },
            });
            timeline.to(track, { x: () => -distance(), ease: "none", duration: 1 });
            timeline.to({}, { duration: END_HOLD }); // pause sur la fin de la rangée
            triggerRef.current = timeline.scrollTrigger ?? null;

            // Les cartes arrivent en douceur quand la section entre à l'écran
            gsap.from(track.querySelectorAll("[data-project-card]"), {
                y: 40,
                opacity: 0,
                stagger: 0.08,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: { trigger: section, start: "top 75%", toggleActions: "play none none none" },
            });

            return () => {
                triggerRef.current = null;
            };
        });

        // Mobile : chaque carte apparaît quand elle arrive à l'écran
        mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
            track.querySelectorAll<HTMLElement>("[data-project-card]").forEach((card) => {
                gsap.from(card, {
                    y: 24,
                    opacity: 0,
                    duration: 0.6,
                    ease: "power3.out",
                    scrollTrigger: { trigger: card, start: "top 90%", toggleActions: "play none none none" },
                });
            });
        });

        return () => mm.revert();
    }, []);

    // Au clavier : quand une carte reçoit le focus, on fait défiler la page jusqu'à elle
    const revealCard = (card: HTMLElement) => {
        const trigger = triggerRef.current;
        const track = trackRef.current;
        if (!trigger || !track) return;
        const maxShift = track.scrollWidth - document.documentElement.clientWidth;
        if (maxShift <= 0) return;
        const shift = Math.min(maxShift, Math.max(0, card.offsetLeft - 24));
        const target = trigger.start + (shift / maxShift) * ((trigger.end - trigger.start) / (1 + END_HOLD));
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { immediate: true });
        else window.scrollTo(0, target);
    };

    return (
        <div ref={sectionRef} className="w-full py-24 md:overflow-hidden md:py-30">
            <div className="w-full max-w-6xl mx-auto px-6">
                <SectionHeader
                    title="Mes"
                    highlight="projets"
                    subtitle="Des sites conçus et développés sur mesure, pour de vraies activités."
                />
            </div>

            <div
                ref={trackRef}
                className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 md:mx-0 md:flex md:w-max md:max-w-none md:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] md:motion-reduce:w-full md:motion-reduce:snap-x md:motion-reduce:snap-mandatory md:motion-reduce:overflow-x-auto"
            >
                {projects.map((project) => (
                    <button
                        key={project.id}
                        type="button"
                        data-project-card
                        onClick={() => openModal(project.id)}
                        onFocus={(event) => revealCard(event.currentTarget)}
                        className="group flex w-full flex-col md:shrink-0 md:snap-start items-stretch justify-start text-left rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] cursor-pointer transition-colors duration-300 hover:border-studio-neon/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-studio-neon md:w-[min(46vw,calc((100svh-20rem)*1.6))] lg:w-[min(560px,calc((100svh-20rem)*1.6))]"
                    >
                        <div className="relative aspect-video w-full overflow-hidden bg-white/[0.02]">
                            {project.coverUrl ? (
                                <Image
                                    src={project.coverUrl}
                                    alt={`Page d'accueil du site ${project.title}`}
                                    fill
                                    sizes="(min-width: 1024px) 560px, (min-width: 768px) 46vw, 100vw"
                                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                                />
                            ) : (
                                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center px-6 text-center text-2xl md:text-3xl font-bold tracking-tight text-white/20">
                                    {project.title}
                                </span>
                            )}
                        </div>
                        <div className="flex flex-1 flex-col p-6">
                            <div className="flex flex-wrap items-center gap-3">
                                <h3 className="text-lg font-bold tracking-tight text-white">{project.title}</h3>
                                {project.statusLabel && (
                                    <span className="px-3 py-1 rounded-full border border-studio-neon/30 text-studio-neon text-xs">
                                        {project.statusLabel}
                                    </span>
                                )}
                            </div>
                            <p className="mt-2 text-sm text-white/60 leading-relaxed">{project.summary}</p>
                            <span className="mt-auto inline-block pt-4 text-sm font-semibold text-studio-neon">
                                En savoir plus
                            </span>
                        </div>
                    </button>
                ))}

                {/* En bout de rangée : l'appel à l'action, sans encadré */}
                <div
                    data-project-card
                    className="flex w-full flex-col items-center justify-center gap-6 py-10 text-center md:w-[min(46vw,26rem)] md:shrink-0 md:snap-start md:px-6 md:py-0"
                >
                    <h3 className="text-balance text-2xl md:text-3xl font-bold tracking-tight text-white">
                        Vous voulez être le prochain ?
                    </h3>
                    <p className="max-w-xs text-sm text-white/60 leading-relaxed">
                        Parlez-moi de votre projet en quelques clics, je vous recontacte avec une première idée de prix.
                    </p>
                    <a
                        href="#contact"
                        onClick={(event) => {
                            event.preventDefault();
                            scrollToSection("contact");
                        }}
                        onFocus={(event) => revealCard(event.currentTarget.parentElement as HTMLElement)}
                        className="group flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-studio-neon px-6 py-3 text-sm font-semibold text-black shadow-[0_0_30px_rgba(57,255,20,0.35)] transition-[background-color,box-shadow] hover:bg-white hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] md:w-auto"
                    >
                        Demander mon devis en ligne
                    </a>
                </div>
            </div>
        </div>
    );
}
