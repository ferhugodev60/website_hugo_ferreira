"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Phone, X } from "lucide-react";
import { getLenis } from "@/lib/gsap";

type ContactLink = { label: string; detail: string; href: string; icon: ReactNode };

// Pictogrammes des réseaux (lucide n'a plus les logos de marque)
const InstagramIcon = (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
);
const GithubIcon = (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
        <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2 0-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4 18.3 4.3 18.3 4.3c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
);

const LINKS: ContactLink[] = [
    { label: "Téléphone", detail: "07 68 97 60 12", href: "tel:+33768976012", icon: <Phone className="h-[18px] w-[18px]" aria-hidden="true" /> },
    { label: "Instagram", detail: "@hugoferreira_design", href: "https://www.instagram.com/hugoferreira_design/", icon: InstagramIcon },
    { label: "GitHub", detail: "ferhugodev60", href: "https://github.com/ferhugodev60", icon: GithubIcon },
];

/*
 * Panneau de contact qui glisse depuis la droite (ouvert par le bouton Contact de la navbar).
 * Fond flouté, fermeture par la croix, un clic à côté ou la touche Échap.
 */
export default function ContactDrawer({
    open,
    onClose,
    onBookCall,
}: {
    open: boolean;
    onClose: () => void;
    onBookCall: () => void;
}) {
    const reduceMotion = useReducedMotion();
    const panelRef = useRef<HTMLElement>(null);

    // À l'ouverture : focus sur la croix, défilement de la page bloqué, Échap pour fermer
    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        // Focus sur le panneau lui-même : pas d'anneau de focus sur la croix à l'ouverture
        panelRef.current?.focus();
        const lenis = getLenis();
        lenis?.stop();
        const overflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.documentElement.style.overflow = overflow;
            lenis?.start();
            previous?.focus();
        };
    }, [open, onClose]);

    const slide = reduceMotion
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
        : {
              initial: { x: "105%" },
              animate: { x: 0 },
              exit: { x: "105%", transition: { duration: 0.28, ease: [0.4, 0, 1, 1] as const } },
              transition: { type: "spring" as const, stiffness: 320, damping: 34 },
          };

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-[60]">
                    {/* Fond assombri et flouté : un clic ferme le panneau */}
                    <motion.div
                        aria-hidden="true"
                        onClick={onClose}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.25 }}
                        className="absolute inset-0 bg-black/50 backdrop-blur-md"
                    />

                    <motion.aside
                        {...slide}
                        ref={panelRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="contact-drawer-title"
                        className="absolute inset-y-3 right-3 flex w-[min(30rem,calc(100%-1.5rem))] flex-col overflow-y-auto rounded-[1.75rem] outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border border-white/10 bg-[#111111] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.6)] md:inset-y-4 md:right-4 md:p-8"
                    >
                        {/* En-tête : photo, nom, métier, fermeture */}
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <Image
                                    src="/images/hugo-avatar.jpg"
                                    alt=""
                                    width={56}
                                    height={56}
                                    className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white/10"
                                />
                                <div>
                                    <p className="font-semibold text-white">Hugo Ferreira</p>
                                    <p className="text-sm text-white/55">Développeur web à Compiègne</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Fermer"
                                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/80 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        <h2 id="contact-drawer-title" className="mt-8 text-3xl font-black leading-tight tracking-tight text-white md:text-4xl">
                            Parlons de votre <span className="text-studio-neon">projet.</span>
                        </h2>

                        <p className="mt-3 text-[15px] leading-relaxed text-white/60">
                            Un appel de 20 minutes, offert, pour faire le point sur votre activité et vos besoins.
                        </p>

                        {/* Action principale : le formulaire de demande d'appel (même style que le bouton de l'accueil) */}
                        <button
                            type="button"
                            onClick={onBookCall}
                            className="mt-6 flex w-full cursor-pointer items-center justify-center rounded-full bg-studio-neon px-8 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-white"
                        >
                            Réserver mon appel gratuit
                        </button>

                        <div className="my-6 flex items-center gap-4 text-sm text-white/40" aria-hidden="true">
                            <span className="h-px flex-1 bg-white/10" />
                            ou
                            <span className="h-px flex-1 bg-white/10" />
                        </div>

                        {/* Autres moyens de contact */}
                        <ul className="flex flex-col gap-3">
                            {LINKS.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        {...(link.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                                        className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-studio-neon/40 hover:bg-white/[0.06]"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-studio-black text-white ring-1 ring-white/10 transition-colors group-hover:text-studio-neon">
                                            {link.icon}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-semibold text-white">{link.label}</span>
                                            <span className="block truncate text-sm text-white/55">{link.detail}</span>
                                        </span>
                                        <ArrowUpRight
                                            className="mr-1 h-5 w-5 shrink-0 text-white/40 transition-colors group-hover:text-studio-neon"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );
}
