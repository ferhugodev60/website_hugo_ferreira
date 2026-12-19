"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { Activity, Briefcase, CalendarDays, Check, Gift, ShoppingBag } from "lucide-react";
import { offers } from "@/data/offers";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { OfferSceneView, buildSceneTimeline, restoreScenes } from "@/components/features/offers/OfferScenes";

const titleStart = ["Un", "site", "développé"];
const titleNeon = ["pour", "vous,"];
const titleEnd = ["pas", "un", "modèle", "tout", "fait"];

const priceFormat = new Intl.NumberFormat("fr-FR");
const formatPrice = (value: number) => `${priceFormat.format(Math.round(value))} €`;
const priceValue = (price: string) => Number(price.replace(/\D/g, ""));

const customNeeds = [
    { label: "Boutique", Icon: ShoppingBag },
    { label: "Réservation", Icon: CalendarDays },
    { label: "Espace pro", Icon: Briefcase },
    { label: "Cartes cadeaux", Icon: Gift },
];

// Le halo vert suit la souris sur la carte survolée
function trackSpotlight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

// Carte avec une bordure d'1 px qui s'allume autour du curseur
const glowCard = "group relative rounded-3xl bg-white/10 p-px [--mx:50%] [--my:0px]";
const glowBorder =
    "pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(240px_circle_at_var(--mx)_var(--my),rgba(57,255,20,0.75),transparent_65%)]";
const glowInner =
    "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(320px_circle_at_var(--mx)_var(--my),rgba(57,255,20,0.07),transparent_60%)]";
const cardSurface = "relative flex h-full flex-col overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#0d0d0d]";

export default function Offers() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;

        const mm = gsap.matchMedia();
        const ctx = gsap.context(() => {
            mm.add(
                {
                    desktop: "(min-width: 1024px)",
                    mobile: "(max-width: 1023.98px)",
                    reduce: "(prefers-reduced-motion: reduce)",
                },
                (context) => {
                    const { desktop, reduce } = context.conditions ?? {};
                    if (reduce) return; // le balisage montre déjà l'état final

                    const q = gsap.utils.selector(section);
                    const grid = q("[data-grid]")[0] as HTMLElement;
                    const cards = q("[data-card]") as HTMLElement[];

                    // 1. Titre : les mots montent un par un, en sortant d'un léger flou
                    gsap.from(q("[data-word]"), {
                        yPercent: 70,
                        opacity: 0,
                        filter: "blur(8px)",
                        stagger: 0.06,
                        duration: 0.9,
                        ease: "power3.out",
                        scrollTrigger: { trigger: q("[data-title]")[0], start: "top 85%", toggleActions: "play none none none" },
                    });

                    // 2. Halo de fond qui glisse plus lentement que la page (parallaxe)
                    gsap.fromTo(q("[data-backdrop]"), { yPercent: -15 }, {
                        yPercent: 15,
                        ease: "none",
                        scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
                    });

                    // 3. Entrée des cartes
                    if (desktop) {
                        // Sur grand écran : les cartes arrivent en éventail, comme un jeu de cartes,
                        // puis se rangent dans la grille au rythme du scroll
                        const middle = (cards.length - 1) / 2;
                        cards.forEach((card, i) => {
                            const offset = i - middle;
                            gsap.fromTo(card, {
                                x: () => grid.offsetWidth / 2 - (card.offsetLeft + card.offsetWidth / 2) + offset * 56,
                                y: () => 110 + Math.abs(offset) * 26,
                                rotation: offset * 7,
                                scale: 0.84,
                            }, {
                                x: 0,
                                y: 0,
                                rotation: 0,
                                scale: 1,
                                ease: "none",
                                scrollTrigger: {
                                    trigger: grid,
                                    start: "top 92%",
                                    end: "top 28%",
                                    scrub: 0.8,
                                    invalidateOnRefresh: true,
                                },
                            });
                        });
                    } else {
                        cards.forEach((card) => {
                            gsap.from(card, {
                                y: 48,
                                opacity: 0,
                                duration: 0.9,
                                ease: "power3.out",
                                scrollTrigger: { trigger: card, start: "top 90%", toggleActions: "play none none none" },
                            });
                        });
                    }

                    // 4. Contenu des cartes : avantages cochés un par un, trait, prix qui défile
                    cards.forEach((card, i) => {
                        const price = card.querySelector<HTMLElement>("[data-price]")!;
                        const target = Number(price.dataset.value);
                        const counter = { value: 0 };
                        price.textContent = formatPrice(0);

                        gsap.timeline({
                            delay: desktop ? i * 0.12 : 0,
                            scrollTrigger: {
                                trigger: desktop ? grid : card,
                                start: desktop ? "top 40%" : "top 70%",
                                toggleActions: "play none none none",
                            },
                        })
                            .from(card.querySelectorAll("[data-feature]"), {
                                opacity: 0,
                                x: -12,
                                stagger: 0.08,
                                duration: 0.5,
                                ease: "power2.out",
                            })
                            .from(card.querySelector("[data-rule]"), { scaleX: 0, duration: 0.9, ease: "power3.inOut" }, "<0.1")
                            .to(counter, {
                                value: target,
                                duration: 1.3,
                                ease: "power2.out",
                                onUpdate: () => {
                                    price.textContent = formatPrice(counter.value);
                                },
                            }, "<");
                    });

                    // 5. Les mini-scènes tournent en boucle, seulement quand la carte est visible
                    cards.forEach((card) => {
                        const scene = card.querySelector<HTMLElement>("[data-scene]");
                        if (!scene) return;
                        const loop = buildSceneTimeline(scene);
                        ScrollTrigger.create({
                            trigger: card,
                            start: "top bottom",
                            end: "bottom top",
                            onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
                        });
                    });

                    // 6. Cartes « sur-mesure » et « maintenance »
                    gsap.from(q("[data-extra]"), {
                        y: 40,
                        opacity: 0,
                        stagger: 0.12,
                        duration: 0.9,
                        ease: "power3.out",
                        scrollTrigger: { trigger: q("[data-extras]")[0], start: "top 88%", toggleActions: "play none none none" },
                    });
                    gsap.from(q("[data-need]"), {
                        scale: 0.6,
                        opacity: 0,
                        stagger: 0.07,
                        duration: 0.5,
                        ease: "back.out(2)",
                        scrollTrigger: { trigger: q("[data-extras]")[0], start: "top 75%", toggleActions: "play none none none" },
                    });

                    // 7. Bouton magnétique : il se laisse attirer par la souris
                    const magnet = q("[data-magnetic]")[0] as HTMLElement | undefined;
                    if (!magnet || !window.matchMedia("(pointer: fine)").matches) return;
                    const xTo = gsap.quickTo(magnet, "x", { duration: 0.5, ease: "power3.out" });
                    const yTo = gsap.quickTo(magnet, "y", { duration: 0.5, ease: "power3.out" });
                    const onMove = (event: globalThis.PointerEvent) => {
                        const rect = magnet.getBoundingClientRect();
                        xTo((event.clientX - (rect.left + rect.width / 2)) * 0.3);
                        yTo((event.clientY - (rect.top + rect.height / 2)) * 0.4);
                    };
                    const onLeave = () => {
                        xTo(0);
                        yTo(0);
                    };
                    magnet.addEventListener("pointermove", onMove);
                    magnet.addEventListener("pointerleave", onLeave);
                    return () => {
                        magnet.removeEventListener("pointermove", onMove);
                        magnet.removeEventListener("pointerleave", onLeave);
                    };
                }
            );
        }, section);

        return () => {
            mm.revert();
            ctx.revert();
            restoreScenes(section);
        };
    }, []);

    return (
        <section ref={sectionRef} id="offres" className="relative w-full max-w-6xl mx-auto px-6 py-24 md:py-32">
            {/* Halo vert derrière les cartes */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
                <div
                    data-backdrop
                    className="absolute left-1/2 top-1/2 h-[46rem] w-[70rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(57,255,20,0.10)_0%,rgba(57,255,20,0.03)_40%,transparent_70%)]"
                />
            </div>

            <div className="relative mb-14 md:mb-20 text-center">
                <h2 data-title className="mx-auto max-w-3xl text-balance text-3xl md:text-5xl font-bold tracking-tight text-white leading-[1.1]">
                    {titleStart.map((word) => (
                        <span key={word} data-word className="inline-block">{word}&nbsp;</span>
                    ))}
                    {titleNeon.map((word) => (
                        <span key={word} data-word className="inline-block text-studio-neon">{word}&nbsp;</span>
                    ))}
                    {titleEnd.map((word, i) => (
                        <span key={word} data-word className="inline-block">
                            {word}
                            {i < titleEnd.length - 1 ? "\u00a0" : ""}
                        </span>
                    ))}
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-sm md:text-base text-white/60 leading-relaxed">
                    Choisissez un point de départ : chaque site est ensuite construit autour de votre activité.
                </p>
            </div>

            <div data-grid className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {offers.map((offer) => (
                    <article key={offer.name} data-card onPointerMove={trackSpotlight} className={glowCard}>
                        <div aria-hidden="true" className={glowBorder} />
                        <div className={cardSurface}>
                            <div aria-hidden="true" className={glowInner} />

                            <div
                                aria-hidden="true"
                                className="relative flex h-48 items-center justify-center overflow-hidden border-b border-white/[0.06] bg-[radial-gradient(circle_at_50%_135%,rgba(57,255,20,0.24),transparent_65%)]"
                            >
                                <OfferSceneView scene={offer.scene} />
                            </div>

                            <div className="relative flex flex-1 flex-col p-6">
                                <h3 className="text-lg font-bold leading-tight tracking-tight text-white lg:min-h-12">{offer.name}</h3>
                                <p className="mt-2 text-sm text-white/60 leading-relaxed lg:min-h-[3rem]">{offer.pitch}</p>

                                <ul className="mt-5 space-y-3">
                                    {offer.features.map((feature) => (
                                        <li key={feature} data-feature className="flex gap-3 text-sm text-white/80 leading-snug">
                                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-studio-neon/15 text-studio-neon">
                                                <Check size={11} strokeWidth={3} aria-hidden="true" />
                                            </span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-auto pt-8">
                                    <span
                                        data-rule
                                        aria-hidden="true"
                                        className="block h-px w-full origin-left bg-gradient-to-r from-studio-neon/60 via-white/10 to-transparent"
                                    />
                                    <p className="mt-4 text-sm text-white/60">
                                        À partir de{" "}
                                        <span className="sr-only">{offer.price}</span>
                                        <span
                                            aria-hidden="true"
                                            data-price
                                            data-value={priceValue(offer.price)}
                                            data-full={offer.price}
                                            className="text-2xl font-semibold tabular-nums text-white"
                                        >
                                            {offer.price}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            <div data-extras className="relative mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div data-extra onPointerMove={trackSpotlight} className={glowCard}>
                    <div aria-hidden="true" className={glowBorder} />
                    <div className={`${cardSurface} p-6`}>
                        <div aria-hidden="true" className={glowInner} />
                        <h3 className="relative text-lg font-bold text-white tracking-tight">Projet sur-mesure</h3>
                        <p className="relative mt-2 text-sm text-white/60 leading-relaxed">
                            Boutique, réservation, espace professionnel, cartes cadeaux : quand votre projet combine
                            plusieurs besoins, je le chiffre sur devis.
                        </p>
                        <ul aria-hidden="true" className="relative mt-5 flex flex-wrap gap-2">
                            {customNeeds.map(({ label, Icon }) => (
                                <li
                                    key={label}
                                    data-need
                                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80"
                                >
                                    <Icon size={13} className="text-studio-neon" />
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div data-extra onPointerMove={trackSpotlight} className={glowCard}>
                    <div aria-hidden="true" className={glowBorder} />
                    <div className={`${cardSurface} p-6`}>
                        <div aria-hidden="true" className={glowInner} />
                        <div className="relative flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-white tracking-tight">Maintenance</h3>
                            <span className="rounded-full bg-studio-neon/15 px-2.5 py-0.5 text-xs font-semibold text-studio-neon">
                                1er mois offert
                            </span>
                        </div>
                        <p className="relative mt-2 text-sm text-white/60 leading-relaxed">
                            Ensuite 45 € par mois si vous le souhaitez, sans engagement : mises à jour techniques,
                            surveillance, petites modifications et corrections.
                        </p>
                        {/* Tracé de « surveillance » qui défile en continu */}
                        <div aria-hidden="true" className="relative mt-5 flex items-center gap-3">
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-studio-neon opacity-60 motion-reduce:hidden" />
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-studio-neon" />
                            </span>
                            <span className="text-xs text-white/60">Surveillance active</span>
                            <Activity size={14} className="text-studio-neon/70" />
                            <svg viewBox="0 0 240 28" className="heartbeat h-7 flex-1" preserveAspectRatio="none">
                                <path
                                    d="M0 14 H70 L80 14 L88 3 L98 25 L106 9 L112 14 H170 L178 14 L186 5 L194 22 L200 14 H240"
                                    fill="none"
                                    stroke="#39FF14"
                                    strokeWidth="1.5"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative mt-16 flex flex-col items-center gap-5 text-center">
                <p className="text-base md:text-lg font-semibold text-white">
                    Pas sûr de l&apos;offre qu&apos;il vous faut ? On la choisit ensemble pendant l&apos;appel.
                </p>
                <a
                    data-magnetic
                    href="#contact"
                    className="w-full sm:w-auto rounded-full bg-studio-neon px-8 py-4 text-sm font-semibold text-black shadow-[0_0_40px_-8px_rgba(57,255,20,0.6)] transition-[background-color,box-shadow] hover:bg-white hover:shadow-[0_0_50px_-6px_rgba(255,255,255,0.45)]"
                >
                    Réserver mon appel gratuit
                </a>
                <p className="text-xs text-white/60">
                    Prix de départ indicatifs. Le montant définitif est fixé par un devis gratuit.
                </p>
            </div>
        </section>
    );
}
