"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollToSection } from "@/lib/gsap";
import BouncyName from "@/components/ui/bouncy-name";
import HfLogo from "@/components/ui/hf-logo";

type FooterLink = { label: string; href: string; section?: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
    {
        title: "Pages",
        links: [
            { label: "Projets", href: "/#projects", section: "projects" },
            { label: "Déroulé", href: "/#deroule", section: "deroule" },
            { label: "Offres", href: "/#offres", section: "offres" },
            { label: "Maintenance", href: "/#maintenance", section: "maintenance" },
            { label: "Présentation", href: "/#presentation", section: "presentation" },
        ],
    },
    {
        title: "Réseaux",
        links: [
            { label: "Instagram", href: "https://www.instagram.com/hugoferreira_design/", external: true },
            { label: "GitHub", href: "https://github.com/ferhugodev60", external: true },
        ],
    },
    {
        title: "Légal",
        links: [
            { label: "Mentions légales", href: "/mentions-legales" },
            { label: "Confidentialité", href: "/confidentialite" },
        ],
    },
    {
        title: "Contact",
        links: [
            { label: "07 68 97 60 12", href: "tel:+33768976012", external: true },
            { label: "Demander un devis", href: "/#contact", section: "contact" },
        ],
    },
];

export default function SiteFooter() {
    const pathname = usePathname();

    // Sur l'accueil, défilement fluide (Lenis) jusqu'à la section au lieu d'un saut
    const onSectionClick = (event: MouseEvent<HTMLAnchorElement>, section?: string) => {
        if (!section || pathname !== "/") return;
        event.preventDefault();
        scrollToSection(section);
    };

    return (
        <footer className="relative overflow-hidden border-t border-white/5 bg-[#0d0d0d]">
            <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-14 px-6 pt-20 md:grid-cols-[1fr_auto] md:gap-10 md:pt-24">
                {/* Logo + copyright : sous les liens et centrés sur mobile, à gauche sur desktop */}
                <div className="order-last text-center md:order-first md:text-left">
                    <HfLogo className="mx-auto mb-6 h-10 w-10 md:mx-0" />
                    <p className="text-sm text-white/50">© {new Date().getFullYear()} Hugo Ferreira. Tous droits réservés.</p>
                    <p className="mx-auto mt-2 max-w-xs text-sm text-white/35 leading-relaxed md:mx-0">
                        Développeur web à Compiègne (Oise). Sites sur-mesure pour commerçants et artisans, partout en France.
                    </p>
                </div>

                {/* Colonnes de liens */}
                <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-6 gap-y-12 text-center sm:grid-cols-4 md:text-left lg:gap-x-16">
                    {COLUMNS.map((column) => (
                        <div key={column.title}>
                            <h2 className="text-sm font-semibold text-white">{column.title}</h2>
                            <ul className="mt-5 flex flex-col items-center gap-4 md:items-start">
                                {column.links.map((link) => (
                                    <li key={link.label}>
                                        {link.external ? (
                                            <a
                                                href={link.href}
                                                {...(link.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                                                className="text-sm text-white/70 transition-colors hover:text-studio-neon"
                                            >
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                onClick={(event) => onSectionClick(event, link.section)}
                                                className="text-sm text-white/70 transition-colors hover:text-studio-neon"
                                            >
                                                {link.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>

            {/* Grand nom blanc qui s'efface et se floute vers le bas, coupé par le bord de la page.
                Marge haute de 0.3em (compensée) : sans elle, le masque couperait les lettres qui remontent au survol */}
            <div aria-hidden="true" className="pointer-events-none relative mt-16 select-none md:mt-24">
                <p className="-mb-[0.2em] -mt-[0.3em] pt-[0.3em] whitespace-nowrap text-center text-[13.5vw] font-black leading-none tracking-tight text-white [mask-image:linear-gradient(to_bottom,#000_0.6em,transparent_1.22em)]">
                    <BouncyName text="Hugo Ferreira" />
                </p>
                {/* Flou progressif : trois couches de plus en plus floues vers le bas */}
                <div className="absolute inset-x-0 bottom-0 h-[54%] backdrop-blur-[2px] [mask-image:linear-gradient(to_bottom,transparent,#000_40%)]" />
                <div className="absolute inset-x-0 bottom-0 h-[42%] backdrop-blur-[6px] [mask-image:linear-gradient(to_bottom,transparent,#000_50%)]" />
                <div className="absolute inset-x-0 bottom-0 h-[31%] backdrop-blur-[14px] [mask-image:linear-gradient(to_bottom,transparent,#000_60%)]" />
            </div>
        </footer>
    );
}
