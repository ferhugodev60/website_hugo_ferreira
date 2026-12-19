/**
 * Monogramme HF « Pli » : H en clair, bras du F en vert néon.
 * Tracés repris de docs/brand/hf-symbole-neon.svg (voir docs/brand/README.md).
 */
export default function HfLogo({ className }: { className?: string }) {
    return (
        <svg viewBox="31 28 194 194" role="img" aria-label="Hugo Ferreira" className={className}>
            <path
                fill="var(--color-studio-accent)"
                d="M31 46H75V120H111V46H155V222H111V152H75V222H31Z"
            />
            <path
                fill="var(--color-studio-neon)"
                d="M161 46L225 28.85V64.85L161 82Z M161 120L209 107.14V139.14L161 152Z"
            />
        </svg>
    );
}
