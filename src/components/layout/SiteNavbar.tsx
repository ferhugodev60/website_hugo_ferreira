"use client";

import { useCallback, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import HfLogo from "@/components/ui/hf-logo";
import ContactDrawer from "@/components/layout/ContactDrawer";
import { getLenis, scrollToSection } from "@/lib/gsap";

const LINKS = [
    { label: "Projets", section: "projects" },
    { label: "Déroulé", section: "deroule" },
    { label: "Offres", section: "offres" },
    { label: "Présentation", section: "presentation" },
];

// Défilement à partir duquel la barre se réduit
const COMPACT_AFTER = 80;

/*
 * Barre de navigation flottante en verre flouté.
 * En haut de page : pleine largeur avec les liens. Dès qu'on défile : réduite au logo et au contact.
 * Sur mobile, elle reste toujours réduite.
 */
export default function SiteNavbar() {
    const pathname = usePathname();
    const reduceMotion = useReducedMotion();
    const { scrollY } = useScroll();
    const [compact, setCompact] = useState(false);
    const [contactOpen, setContactOpen] = useState(false);

    const closeContact = useCallback(() => setContactOpen(false), []);

    // « Réserver mon appel » : ferme le panneau puis descend au formulaire de contact
    const bookCall = useCallback(() => {
        setContactOpen(false);
        if (pathname !== "/") {
            window.location.href = "/#contact";
            return;
        }
        // Laisse le panneau libérer le défilement avant de partir vers la section
        window.setTimeout(() => scrollToSection("contact"), 50);
    }, [pathname]);

    useMotionValueEvent(scrollY, "change", (y) => setCompact(y > COMPACT_AFTER));

    // Sur l'accueil, défilement fluide (Lenis) jusqu'à la section au lieu d'un saut
    const goTo = (event: MouseEvent<HTMLAnchorElement>, section?: string) => {
        if (pathname !== "/") return;
        event.preventDefault();
        if (section) {
            scrollToSection(section);
            return;
        }
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    };

    const transition = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36 };

    return (
        <>
        <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 md:top-5 md:px-6">
            <motion.nav
                layout
                transition={transition}
                aria-label="Navigation principale"
                style={{ borderRadius: 9999 }}
                className={`pointer-events-auto flex items-center gap-2 border border-white/10 bg-[#161616]/55 p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl backdrop-saturate-150 ${
                    compact ? "" : "md:w-full md:max-w-6xl"
                }`}
            >
                {/* Logo : retour en haut de page */}
                <motion.div layout="position" transition={transition}>
                    <Link
                        href="/"
                        onClick={(event) => goTo(event)}
                        aria-label="Hugo Ferreira, retour à l'accueil"
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-studio-black ring-1 ring-white/10 transition-colors hover:ring-white/25 md:h-12 md:w-12"
                    >
                        <HfLogo className="h-5 w-5 md:h-6 md:w-6" />
                    </Link>
                </motion.div>

                {/* Liens : visibles seulement en haut de page, sur grand écran */}
                <AnimatePresence initial={false} mode="popLayout">
                    {!compact && (
                        <motion.ul
                            key="links"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1, transition: { duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : 0.1 } }}
                            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.12 } }}
                            className="hidden flex-1 items-center justify-center gap-1 md:flex"
                        >
                            {LINKS.map((link) => (
                                <li key={link.section}>
                                    <Link
                                        href={`/#${link.section}`}
                                        onClick={(event) => goTo(event, link.section)}
                                        className="rounded-full px-4 py-2 text-[15px] text-white/75 transition-colors hover:bg-white/5 hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </motion.ul>
                    )}
                </AnimatePresence>

                {/* Action : ouvre le panneau de contact */}
                <motion.div layout="position" transition={transition} className="flex items-center">
                    <button
                        type="button"
                        onClick={() => setContactOpen(true)}
                        aria-haspopup="dialog"
                        aria-expanded={contactOpen}
                        className="flex h-11 cursor-pointer items-center rounded-full bg-[#F2F2F2] px-6 text-[15px] font-semibold text-studio-black transition-colors hover:bg-white md:h-12 md:px-7"
                    >
                        Contact
                    </button>
                </motion.div>
            </motion.nav>
        </div>

        <ContactDrawer open={contactOpen} onClose={closeContact} onBookCall={bookCall} />
        </>
    );
}
