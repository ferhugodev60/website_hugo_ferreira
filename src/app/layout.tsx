import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import { Inter } from "next/font/google";
import { site } from "@/data/site";
import SmoothScroll from "@/components/layout/SmoothScroll";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    metadataBase: new URL(site.url),
    title: {
        default: "Hugo Ferreira, développeur web à Compiègne | Sites sur-mesure",
        template: "%s | Hugo Ferreira"
    },
    description: "Hugo Ferreira, développeur web à Compiègne (Oise) : création de sites vitrines, de réservation en ligne et de boutiques e-commerce sur-mesure pour commerçants et artisans. Appel gratuit de 20 minutes.",
    alternates: { canonical: "/" },
    openGraph: {
        title: "Hugo Ferreira, développeur web à Compiègne",
        description: "Sites vitrines, réservation en ligne et boutiques sur-mesure pour commerçants et artisans de Compiègne, de l'Oise et de toute la France.",
        url: "/",
        siteName: "Hugo Ferreira",
        locale: "fr_FR",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Hugo Ferreira, développeur web à Compiègne",
        description: "Sites sur-mesure pour commerçants et artisans, à Compiègne et partout en France.",
    },
};

// Données structurées : décrivent l'activité à Google (nom, métier, ville, zone servie)
const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "ProfessionalService",
            "@id": `${site.url}/#business`,
            name: "Hugo Ferreira, développeur web",
            url: site.url,
            image: `${site.url}/opengraph-image`,
            description:
                "Création de sites vitrines, de réservation en ligne et de boutiques e-commerce sur-mesure pour commerçants et artisans.",
            address: {
                "@type": "PostalAddress",
                addressLocality: site.city,
                postalCode: site.postalCode,
                addressRegion: site.region,
                addressCountry: "FR",
            },
            areaServed: [
                { "@type": "City", name: site.city },
                { "@type": "AdministrativeArea", name: site.department },
                { "@type": "Country", name: "France" },
            ],
            priceRange: "€€",
            founder: { "@id": `${site.url}/#person` },
        },
        {
            "@type": "Person",
            "@id": `${site.url}/#person`,
            name: site.name,
            jobTitle: "Développeur web",
            url: site.url,
            sameAs: ["https://github.com/ferhugodev60", "https://www.instagram.com/hugoferreira_design/"],
        },
        {
            "@type": "WebSite",
            "@id": `${site.url}/#website`,
            url: site.url,
            name: site.name,
            inLanguage: "fr-FR",
        },
    ],
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr" className="bg-studio-black text-studio-accent">
        <body
            className={`${inter.className} antialiased`}
            suppressHydrationWarning={true}
        >
        {/* Défilement fluide (Lenis + GSAP) */}
        <SmoothScroll />

        {/* Effet de grain visuel */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-grain" />

        <script
            type="application/ld+json"
            // Contenu statique écrit dans ce fichier, aucune donnée utilisateur
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <main className="relative min-h-screen">
            {children}
        </main>
        </body>
        </html>
    );
}