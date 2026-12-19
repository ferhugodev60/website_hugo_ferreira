"use client";

import { motion, useReducedMotion } from "framer-motion";
import SocialLinks from "@/components/layout/SocialLinks";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";
import VideoPlayer from "@/components/ui/video-player";
import { scrollToSection } from "@/lib/gsap";

export default function Hero() {
    const prefersReducedMotion = useReducedMotion();

    const scrollTo = (id: string) => scrollToSection(id);

    // Apparition douce au chargement (désactivée si l'utilisateur limite les animations)
    const reveal = (delay: number) =>
        prefersReducedMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 16 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
              };

    return (
        <section className="relative min-h-svh w-full overflow-hidden bg-studio-black flex items-center">
            {/* Réseaux sociaux : centrés sur mobile, en haut à droite sur desktop */}
            <div className="absolute top-5 md:top-10 inset-x-0 md:inset-x-auto md:right-10 z-20 flex justify-center md:justify-end px-6">
                <SocialLinks />
            </div>

            {/* Fond : lueurs vertes et grille discrète, dans l'esprit de la miniature vidéo */}
            <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [-webkit-mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]" />
                {/* Lueurs en dégradés radiaux, sans filtre de flou : Safari iOS affiche les grands flous en blocs carrés */}
                {/* Lueur principale : derrière la vidéo (à droite sur grand écran, au centre sur mobile) */}
                <div className="absolute left-1/2 top-[58%] lg:left-[70%] lg:top-1/2 h-[44rem] w-[44rem] md:h-[60rem] md:w-[60rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(57,255,20,0.20)_0%,rgba(57,255,20,0.07)_35%,transparent_65%)]" />
                {/* Lueur secondaire : en haut à gauche, derrière le nom */}
                <div className="absolute -left-48 -top-48 h-[36rem] w-[36rem] md:h-[48rem] md:w-[48rem] bg-[radial-gradient(circle,rgba(16,185,129,0.12)_0%,transparent_65%)]" />
                {/* Transition douce vers la section suivante */}
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-studio-black to-transparent" />
            </div>

            {/* Contenu : texte et boutons à gauche, vidéo à droite sur grand écran ; empilés sur mobile */}
            <div
                className="relative z-10 w-full max-w-6xl mx-auto px-6 pt-[clamp(4rem,11svh,7rem)] pb-[clamp(2rem,6svh,4rem)] md:pt-32 md:pb-16 grid grid-cols-1 gap-[clamp(1rem,3svh,2.25rem)] md:gap-8 lg:gap-x-12 lg:gap-y-8 items-center text-center md:text-left
                    [grid-template-areas:'intro'_'video'_'cta'] lg:grid-cols-[5fr_6fr] lg:[grid-template-areas:'intro_video'_'cta_video']"
            >
                <motion.div {...reveal(0)} className="[grid-area:intro] flex flex-col items-center md:items-start lg:self-end">
                    <p className="mb-1.5 md:mb-3 text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-studio-neon">
                        Développeur web à Compiègne
                    </p>
                    <h1 className="w-full flex flex-col items-center md:items-start">
                        <span className="sr-only">Hugo Ferreira, développeur web à Compiègne</span>
                        <span aria-hidden="true" className="flex flex-col items-center md:items-start w-full">
                            {/* Mobile : nom sur une seule ligne, taille calée sur la largeur de l'écran */}
                            <span className="block md:hidden whitespace-nowrap text-[clamp(1.75rem,9.5vw,3rem)] font-black text-white leading-none uppercase tracking-tight">
                                HUGO FERREIRA
                            </span>
                            {/* Desktop : HUGO plein, FERREIRA avec l'effet interactif au survol */}
                            {/* Léger retrait : compense la marge intégrée au « H » pour l'aligner sur le texte */}
                            <span className="hidden md:block -ml-[0.047em] text-8xl font-black text-white leading-none uppercase tracking-tighter">
                                HUGO
                            </span>
                            {/* Desktop : effet interactif au survol de la souris */}
                            <span className="hidden md:block h-[6.5rem] w-full -mt-4 overflow-visible">
                                <TextHoverEffect text="FERREIRA" />
                            </span>
                        </span>
                    </h1>

                    <p className="max-w-xl text-studio-accent/80 text-sm md:text-lg leading-relaxed mt-[clamp(0.5rem,1.8svh,1.25rem)] md:mt-4">
                        Vitrine, réservation ou boutique en ligne pour commerçants et artisans : je m&apos;occupe de tout, et
                        je reste à vos côtés après la mise en ligne.
                    </p>
                </motion.div>

                <motion.div {...reveal(0.15)} id="presentation" className="[grid-area:video] w-full scroll-mt-8">
                    <VideoPlayer className="shadow-2xl shadow-black/60" />
                    <p className="mt-1 md:mt-3 text-xs md:text-sm text-white/60 text-center md:text-left">
                        Qui je suis et comment je peux vous aider, en 3 minutes.
                    </p>
                </motion.div>

                <motion.div {...reveal(0.3)} className="[grid-area:cta] flex flex-col sm:flex-row justify-center md:justify-start items-center gap-3 md:gap-4 lg:self-start">
                    <button
                        onClick={() => scrollTo("contact")}
                        className="w-full sm:w-auto flex items-center justify-center px-8 py-3.5 md:py-4 bg-studio-neon rounded-full text-sm font-semibold text-black hover:bg-white transition-colors cursor-pointer"
                    >
                        Réserver mon appel gratuit
                    </button>
                    <button
                        onClick={() => scrollTo("projects")}
                        className="w-full sm:w-auto flex items-center justify-center px-8 py-3.5 md:py-4 bg-black/30 backdrop-blur-md border border-white/20 rounded-full text-sm font-semibold text-white hover:text-studio-neon hover:border-studio-neon/40 transition-colors cursor-pointer"
                    >
                        Voir mes réalisations
                    </button>
                </motion.div>
            </div>
        </section>
    );
}
