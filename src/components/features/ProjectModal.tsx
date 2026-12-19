"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { gsap, getLenis, scrollToSection } from "@/lib/gsap";
import { useUIStore } from "@/store/useUIStore";
import { projects } from "@/data/projects";
import LaptopMockup from "@/components/ui/laptop-mockup";

/*
 * Fiche projet plein écran, dans le style du site : le panneau monte depuis le bas (GSAP),
 * grand titre, capture du site, trois cartes (besoin, réalisation, résultat), bouton vert,
 * et un lien vers le projet suivant en bas de page.
 */

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ProjectModal() {
    const { isModalOpen, selectedProjectId, openModal, closeModal } = useUIStore();
    const index = projects.findIndex((p) => p.id === selectedProjectId);
    const project = index >= 0 ? projects[index] : undefined;
    const next = projects[(index + 1) % projects.length];

    const overlayRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const closingRef = useRef(false);

    // Page figée derrière la fiche (scroll natif et Lenis)
    useEffect(() => {
        if (!isModalOpen) return;
        const original = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        getLenis()?.stop();
        return () => {
            document.body.style.overflow = original;
            getLenis()?.start();
        };
    }, [isModalOpen]);

    // Ouverture : le panneau monte depuis le bas
    useIsoLayoutEffect(() => {
        if (!isModalOpen || !panelRef.current || !overlayRef.current) return;
        closingRef.current = false;
        closeRef.current?.focus({ preventScroll: true });
        if (reduceMotion()) return;
        const ctx = gsap.context(() => {
            gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
            gsap.fromTo(panelRef.current, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "power4.out" });
        });
        return () => ctx.revert();
    }, [isModalOpen]);

    // À chaque projet affiché : retour en haut et apparition du contenu
    useIsoLayoutEffect(() => {
        const panel = panelRef.current;
        if (!isModalOpen || !panel || !project) return;
        panel.scrollTop = 0;
        if (reduceMotion()) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-reveal]", { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, delay: 0.25, ease: "power3.out" });
            // L'ordinateur apparaît, puis son écran s'ouvre
            gsap.from("[data-laptop]", { y: 40, opacity: 0, duration: 0.9, delay: 0.35, ease: "power3.out" });
            gsap.from("[data-laptop-lid]", { rotateX: -88, duration: 1.4, delay: 0.55, ease: "power3.out" });
        }, panel);
        return () => ctx.revert();
    }, [isModalOpen, project?.id]);

    // Fermeture : le panneau redescend, puis la fiche est retirée
    const requestClose = useCallback(() => {
        if (closingRef.current) return;
        closingRef.current = true;
        if (reduceMotion() || !panelRef.current || !overlayRef.current) {
            closeModal();
            return;
        }
        gsap.to(overlayRef.current, { opacity: 0, duration: 0.4, ease: "power2.in" });
        gsap.to(panelRef.current, { yPercent: 100, duration: 0.55, ease: "power3.in", onComplete: closeModal });
    }, [closeModal]);

    // Échap ferme la fiche
    useEffect(() => {
        if (!isModalOpen) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") requestClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isModalOpen, requestClose]);

    const goToQuote = () => {
        closeModal();
        // Laisse la page se débloquer avant de faire défiler jusqu'au formulaire
        requestAnimationFrame(() => scrollToSection("contact"));
    };

    if (!isModalOpen || !project) return null;

    const blocks = [
        { title: "Le besoin", text: project.context },
        { title: "Ce que j'ai fait", text: project.approach },
        { title: "Le résultat", text: project.result },
    ];

    return (
        <div className="fixed inset-0 z-[100]">
            <div ref={overlayRef} onClick={requestClose} className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-title"
                data-lenis-prevent
                className="absolute inset-x-0 bottom-0 top-0 overflow-y-auto overscroll-contain bg-studio-black md:top-6 md:rounded-t-[2rem] md:border-t md:border-white/10"
            >
                {/* Barre du haut : reste visible pendant la lecture */}
                <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/5 bg-studio-black/85 px-6 py-4 backdrop-blur-md md:px-10">
                    <span className="truncate text-sm font-semibold text-white/60">{project.title}</span>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={requestClose}
                        aria-label="Fermer la fiche du projet"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-studio-neon/40 hover:text-white cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                <article className="mx-auto w-full max-w-5xl px-6 pt-14 pb-24 md:pt-20 md:pb-30">
                    {/* En-tête */}
                    <header className="text-center">
                        <h2
                            id="project-title"
                            data-reveal
                            className="mx-auto max-w-3xl text-balance text-4xl md:text-6xl font-bold tracking-tight text-white leading-[1.05]"
                        >
                            {project.title}
                        </h2>
                        <p data-reveal className="mx-auto mt-5 max-w-xl text-sm md:text-base text-white/60 leading-relaxed">
                            {project.summary}
                        </p>
                        <div data-reveal className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            {project.liveUrl ? (
                                <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full rounded-full bg-studio-neon px-7 py-3 text-sm font-semibold text-black shadow-[0_0_30px_rgba(57,255,20,0.35)] transition-[background-color,box-shadow] hover:bg-white hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] sm:w-auto"
                                >
                                    Voir le site en ligne
                                </a>
                            ) : (
                                <span className="w-full rounded-full border border-white/10 bg-white/5 px-7 py-3 text-sm font-semibold text-white/50 sm:w-auto">
                                    {project.comingSoon ? project.statusLabel ?? "Bientôt disponible" : "Projet hors ligne"}
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={goToQuote}
                                className="w-full rounded-full border border-white/15 px-7 py-3 text-sm font-semibold text-white transition-colors hover:border-studio-neon/50 hover:text-studio-neon sm:w-auto cursor-pointer"
                            >
                                Demander mon devis
                            </button>
                        </div>
                    </header>

                    {/* Capture du site, affichée sur un ordinateur portable */}
                    <div className="mx-auto mt-14 max-w-4xl md:mt-20">
                        <LaptopMockup>
                            {project.coverUrl ? (
                                <Image
                                    src={project.coverUrl}
                                    alt={`Page d'accueil du site ${project.title}`}
                                    fill
                                    sizes="(min-width: 1024px) 760px, 90vw"
                                    className="object-cover object-top"
                                />
                            ) : (
                                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_120%,rgba(57,255,20,0.18),transparent_70%)] px-6 text-center text-2xl md:text-4xl font-bold tracking-tight text-white/20">
                                    {project.title}
                                </span>
                            )}
                        </LaptopMockup>
                    </div>

                    {/* Le besoin, la réalisation, le résultat */}
                    <div className="mt-16 grid grid-cols-1 gap-4 md:mt-24 md:grid-cols-3">
                        {blocks.map((block) => (
                            <section key={block.title} data-reveal className="rounded-3xl border border-white/10 bg-[#111311] p-6 md:p-8">
                                <h3 className="text-lg md:text-xl font-bold tracking-tight text-white">{block.title}</h3>
                                <p className="mt-3 text-sm text-white/60 leading-relaxed">{block.text}</p>
                            </section>
                        ))}
                    </div>

                    {/* Projet suivant */}
                    {next && next.id !== project.id && (
                        <button
                            type="button"
                            onClick={() => openModal(next.id)}
                            className="group mt-16 flex w-full flex-col items-center gap-2 border-t border-white/10 pt-14 text-center cursor-pointer md:mt-24 md:pt-20"
                        >
                            <span className="text-sm text-white/50">Projet suivant</span>
                            <span className="text-balance text-3xl md:text-5xl font-bold tracking-tight text-white transition-colors group-hover:text-studio-neon">
                                {next.title}
                            </span>
                        </button>
                    )}
                </article>
            </div>
        </div>
    );
}
