import Link from "next/link";

export default function SiteFooter() {
    return (
        <footer className="py-6 px-6 text-center border-t border-white/5">
            <p className="mb-3 text-xs text-white/60">
                Hugo Ferreira, développeur web à Compiègne (Oise). Sites sur-mesure pour commerçants et artisans,
                partout en France.
            </p>
            <div className="flex flex-col items-center gap-2 text-xs text-white/60 sm:flex-row sm:justify-center sm:gap-6">
                <span>© 2026 Hugo Ferreira</span>
                <Link href="/mentions-legales" className="py-2 hover:text-studio-neon transition-colors">Mentions légales</Link>
                <Link href="/confidentialite" className="py-2 hover:text-studio-neon transition-colors">Confidentialité</Link>
            </div>
        </footer>
    );
}
