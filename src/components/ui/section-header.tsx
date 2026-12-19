interface SectionHeaderProps {
    title: string;
}

export default function SectionHeader({ title }: SectionHeaderProps) {
    return (
        <div className="mb-12">
            <h2 className="text-center text-balance text-2xl md:text-3xl font-bold tracking-tight text-white">
                {title}
            </h2>
        </div>
    );
}
