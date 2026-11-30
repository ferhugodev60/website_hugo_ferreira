"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import SectionHeader from "@/components/ui/section-header";
import { offers } from "@/data/offers";

export default function Offers() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section id="offres" className="w-full max-w-6xl mx-auto px-6 py-20">
            <SectionHeader label="Offres" title="Un site développé pour vous, pas un modèle tout fait" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {offers.map((offer, i) => (
                        <motion.article
                            key={offer.name}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-40px" }}
                            transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 md:hover:border-studio-neon/40"
                        >
                            <h3 className="text-lg font-bold leading-tight tracking-tight text-white lg:min-h-12">{offer.name}</h3>
                            <p className="mt-2 text-sm text-white/60 leading-relaxed lg:min-h-[3rem]">{offer.pitch}</p>

                            <ul className="mt-4 space-y-3">
                                {offer.features.map((feature) => (
                                    <li key={feature} className="flex gap-3 text-sm text-white/80 leading-snug">
                                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-studio-neon/15 text-studio-neon">
                                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                                        </span>
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            {/* Le prix vient après ce que contient l'offre, en taille discrète */}
                            <p className="mt-auto pt-6 text-sm text-white/60">
                                À partir de <span className="text-lg font-semibold text-white">{offer.price}</span>
                            </p>
                        </motion.article>
                ))}
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                    <div>
                        <h3 className="text-lg font-bold text-white tracking-tight">Projet sur-mesure</h3>
                        <p className="mt-2 text-sm text-white/60 leading-relaxed">
                            Boutique, réservation, espace professionnel, cartes cadeaux : quand votre projet combine
                            plusieurs besoins, je le chiffre sur devis.
                        </p>
                    </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-bold text-white tracking-tight">Maintenance</h3>
                            <span className="rounded-full bg-studio-neon/15 px-2.5 py-0.5 text-xs font-semibold text-studio-neon">
                                1er mois offert
                            </span>
                        </div>
                        <p className="mt-2 text-sm text-white/60 leading-relaxed">
                            Ensuite 45 € par mois si vous le souhaitez, sans engagement : mises à jour techniques,
                            surveillance, petites modifications et corrections.
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-12 flex flex-col items-center gap-4 text-center">
                <p className="text-base md:text-lg font-semibold text-white">
                    Pas sûr de l&apos;offre qu&apos;il vous faut ? On la choisit ensemble pendant l&apos;appel.
                </p>
                <a
                    href="#contact"
                    className="w-full sm:w-auto rounded-full bg-studio-neon px-8 py-4 text-sm font-semibold text-black hover:bg-white transition-colors"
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
