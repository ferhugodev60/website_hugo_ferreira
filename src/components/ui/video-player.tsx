"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { site } from "@/data/site";

/** Lecteur de la vidéo de présentation : miniature + bouton lecture, contrôles affichés après le lancement. */
export default function VideoPlayer({ className = "" }: { className?: string }) {
    const { src, poster, title } = site.video;
    const videoRef = useRef<HTMLVideoElement>(null);
    // Les contrôles du navigateur n'apparaissent qu'après le lancement, pour ne pas masquer la miniature
    const [started, setStarted] = useState(false);

    const startVideo = () => {
        setStarted(true);
        videoRef.current?.play().catch(() => {});
    };

    return (
        <div className={`relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] ${className}`}>
            {src ? (
                <>
                    <video
                        ref={videoRef}
                        src={src}
                        poster={poster ?? undefined}
                        controls={started}
                        playsInline
                        preload="none"
                        aria-label={title}
                        onPlay={() => setStarted(true)}
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                    {!started && (
                        <button
                            type="button"
                            onClick={startVideo}
                            aria-label="Lancer la vidéo de présentation"
                            className="group absolute inset-0 flex items-end justify-end p-4 md:p-6 cursor-pointer"
                        >
                            <span className="flex h-14 w-14 md:h-16 md:w-16 items-center justify-center rounded-full bg-black/60 text-studio-neon ring-1 ring-studio-neon/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110 group-focus-visible:ring-2">
                                <Play size={26} fill="currentColor" className="ml-1" aria-hidden="true" />
                            </span>
                        </button>
                    )}
                </>
            ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                    <span className="flex items-center justify-center h-16 w-16 rounded-full border border-studio-neon/40 text-studio-neon">
                        <Play size={28} fill="currentColor" className="ml-1" aria-hidden="true" />
                    </span>
                    <p className="text-sm text-white/60">Vidéo à venir</p>
                </div>
            )}
        </div>
    );
}
