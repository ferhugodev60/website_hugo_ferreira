import { Check, CreditCard, Mail, MousePointer2, ShoppingCart } from "lucide-react";
import type { OfferScene } from "@/data/offers";
import { gsap } from "@/lib/gsap";

/*
 * Mini-scènes décoratives en haut de chaque carte d'offre.
 * Le balisage représente l'état FINAL de l'animation : sans JavaScript ou si
 * l'utilisateur limite les animations, la scène reste lisible et complète.
 * GSAP rejoue ensuite la scène en boucle quand la carte est à l'écran.
 */

const box = "relative h-[140px] w-[220px] select-none";
const frame = "absolute inset-0 overflow-hidden rounded-lg border border-white/15 bg-studio-black shadow-2xl shadow-black/60";
const bar = "flex h-6 items-center gap-1.5 border-b border-white/10 bg-white/[0.06] px-2.5";
const notif = "flex items-center gap-1.5 rounded-md bg-white px-2 py-1.5 text-[9px] font-semibold text-black shadow-lg";

function Dots() {
    return (
        <>
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
        </>
    );
}

function Cursor() {
    return (
        <span data-cursor className="pointer-events-none absolute left-0 top-0 z-20 opacity-0">
            <MousePointer2 size={16} className="fill-white text-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
        </span>
    );
}

function VitrineScene() {
    return (
        <div data-scene="vitrine" className={box}>
            <div className={frame}>
                <div className={bar}>
                    <Dots />
                    <span className="ml-1.5 text-[9px] text-white/50">votre-site.fr</span>
                </div>
                <div className="p-3">
                    <span data-bar className="block h-2.5 w-28 rounded-full bg-white/80" />
                    <span data-bar className="mt-1.5 block h-2 w-20 rounded-full bg-white/25" />
                    <span data-btn className="relative mt-3 inline-flex rounded-full bg-studio-neon px-2.5 py-1 text-[9px] font-bold text-black">
                        Appeler
                        <span data-ring className="absolute inset-0 rounded-full border-2 border-studio-neon opacity-0" />
                    </span>
                </div>
                <div className="absolute inset-x-3 bottom-3 grid grid-cols-3 gap-1.5">
                    <span data-tile className="h-7 rounded bg-white/10" />
                    <span data-tile className="h-7 rounded bg-white/10" />
                    <span data-tile className="h-7 rounded bg-white/10" />
                </div>
            </div>
            <Cursor />
        </div>
    );
}

function ContenuScene() {
    return (
        <div data-scene="contenu" className={box}>
            <div className={frame}>
                <div className={bar}>
                    <Dots />
                    <span className="ml-1.5 text-[9px] text-white/50">Votre espace</span>
                </div>
                <div className="p-3">
                    <span className="block text-[8px] font-semibold uppercase tracking-wider text-white/40">Titre de l&apos;actualité</span>
                    <span className="mt-1 flex h-6 items-center rounded border border-white/15 bg-white/[0.04] px-2 text-[10px] text-white">
                        <span data-typed data-full="Nouveau : menu d'hiver">Nouveau : menu d&apos;hiver</span>
                        <span className="ml-px h-3 w-px animate-pulse bg-studio-neon" />
                    </span>
                    <span className="mt-2 block h-1.5 w-full rounded-full bg-white/10" />
                    <span className="mt-1 block h-1.5 w-3/4 rounded-full bg-white/10" />
                </div>
                <span data-toast className={`absolute bottom-3 left-3 ${notif}`}>
                    <Check size={10} strokeWidth={3} className="text-green-700" />
                    Publié
                </span>
                <span data-btn className="absolute bottom-3 right-3 inline-flex rounded-full bg-studio-neon px-2.5 py-1 text-[9px] font-bold text-black">
                    Publier
                </span>
            </div>
            <Cursor />
        </div>
    );
}

// Deux semaines de calendrier : dimanches fermés, un créneau réservé
const days = Array.from({ length: 14 }, (_, i) => 15 + i);
const SLOT = 8;

function ReservationScene() {
    return (
        <div data-scene="reservation" className={box}>
            <div className={frame}>
                <div className={`${bar} justify-between`}>
                    <span className="flex gap-1.5"><Dots /></span>
                    <span className="text-[9px] font-semibold text-white/70">Décembre</span>
                </div>
                <div className="grid grid-cols-7 gap-1 p-2.5">
                    {days.map((day, i) => {
                        const closed = i % 7 === 6;
                        if (i === SLOT) {
                            return (
                                <span key={day} data-slot className="flex h-[18px] items-center justify-center rounded bg-studio-neon text-[8px] font-bold text-black">
                                    {day}
                                </span>
                            );
                        }
                        return (
                            <span
                                key={day}
                                className={`flex h-[18px] items-center justify-center rounded text-[8px] ${closed ? "text-white/20" : "bg-white/[0.07] text-white/70"}`}
                            >
                                {day}
                            </span>
                        );
                    })}
                </div>
                <span data-notif className={`absolute inset-x-2.5 bottom-2.5 ${notif}`}>
                    <Mail size={11} className="shrink-0 text-green-700" />
                    Confirmée : mardi 23, 14 h
                </span>
            </div>
            <Cursor />
        </div>
    );
}

function BoutiqueScene() {
    return (
        <div data-scene="boutique" className={box}>
            <div className={frame}>
                <div className={`${bar} justify-between`}>
                    <span className="flex gap-1.5"><Dots /></span>
                    <span data-cart className="relative mr-1 text-white/70">
                        <ShoppingCart size={12} />
                        <span data-count data-full="2" className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-studio-neon px-0.5 text-[8px] font-bold text-black">
                            2
                        </span>
                    </span>
                </div>
                <div className="grid h-[calc(100%-1.5rem)] grid-cols-2 gap-2.5 p-2.5">
                    <div>
                        <span className="block h-12 rounded bg-[linear-gradient(135deg,rgba(57,255,20,0.45),rgba(16,185,129,0.15))]" />
                        <span className="mt-1.5 block h-1.5 w-14 rounded-full bg-white/40" />
                        <span className="mt-1 block text-[9px] font-semibold text-white">24 €</span>
                    </div>
                    <div className="flex flex-col justify-between">
                        <span data-btn className="inline-flex self-start rounded-full bg-studio-neon px-2 py-1 text-[8px] font-bold text-black">
                            Ajouter au panier
                        </span>
                        <span data-notif className={notif}>
                            <CreditCard size={11} className="shrink-0 text-green-700" />
                            Payé
                        </span>
                    </div>
                </div>
            </div>
            <span data-dot className="pointer-events-none absolute left-0 top-0 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-studio-neon opacity-0 shadow-[0_0_10px_rgba(57,255,20,0.9)]" />
            <Cursor />
        </div>
    );
}

export function OfferSceneView({ scene }: { scene: OfferScene }) {
    switch (scene) {
        case "vitrine":
            return <VitrineScene />;
        case "contenu":
            return <ContenuScene />;
        case "reservation":
            return <ReservationScene />;
        case "boutique":
            return <BoutiqueScene />;
    }
}

/* -------------------------------------------------------------------------- */
/* Animations des scènes (GSAP)                                               */
/* -------------------------------------------------------------------------- */

// Position d'un élément dans la scène, sans tenir compte des transformations
// appliquées aux cartes (éventail, échelle) : on additionne les offsets.
function pointIn(root: HTMLElement, el: HTMLElement, fx = 0.5, fy = 0.55) {
    let x = 0;
    let y = 0;
    let node: HTMLElement | null = el;
    while (node && node !== root) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
    }
    return { x: x + el.offsetWidth * fx, y: y + el.offsetHeight * fy };
}

function one(root: HTMLElement, selector: string) {
    return root.querySelector<HTMLElement>(selector)!;
}

// Ouverture et fin communes : le curseur arrive, la scène s'efface avant de reboucler
function baseTimeline(root: HTMLElement) {
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.4 });
    tl.set(root, { opacity: 1 }).set(one(root, "[data-cursor]"), { x: 200, y: 130, opacity: 0 });
    return tl;
}

function moveCursorTo(tl: gsap.core.Timeline, root: HTMLElement, target: HTMLElement) {
    const cursor = one(root, "[data-cursor]");
    tl.to(cursor, { opacity: 1, duration: 0.2 })
        .to(cursor, {
            x: () => pointIn(root, target).x,
            y: () => pointIn(root, target).y,
            duration: 0.75,
            ease: "power2.inOut",
        }, "<")
        .to(target, { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1, ease: "power1.inOut" });
}

function endLoop(tl: gsap.core.Timeline, root: HTMLElement) {
    tl.to(one(root, "[data-cursor]"), { opacity: 0, duration: 0.25 }, "+=0.3")
        .to(root, { opacity: 0, duration: 0.4, ease: "power1.in" }, "+=1.6");
}

function vitrine(root: HTMLElement) {
    const tl = baseTimeline(root);
    const btn = one(root, "[data-btn]");
    tl.fromTo(root.querySelectorAll("[data-bar]"), { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", stagger: 0.15, duration: 0.5, ease: "power3.out" })
        .fromTo(root.querySelectorAll("[data-tile]"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.4, ease: "power2.out" }, "-=0.25")
        .fromTo(btn, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2.2)" }, "-=0.2");
    moveCursorTo(tl, root, btn);
    tl.fromTo(one(root, "[data-ring]"), { scale: 1, opacity: 0.9 }, { scale: 1.9, opacity: 0, duration: 0.7, ease: "power2.out" }, "<");
    endLoop(tl, root);
    return tl;
}

function contenu(root: HTMLElement) {
    const tl = baseTimeline(root);
    const typed = one(root, "[data-typed]");
    const full = typed.dataset.full ?? "";
    const progress = { n: 0 };
    const toast = one(root, "[data-toast]");
    tl.set(toast, { opacity: 0 })
        .fromTo(progress, { n: 0 }, {
            n: full.length,
            duration: 1.4,
            ease: "none",
            onUpdate: () => {
                typed.textContent = full.slice(0, Math.round(progress.n));
            },
        }, "+=0.2");
    moveCursorTo(tl, root, one(root, "[data-btn]"));
    tl.fromTo(toast, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "back.out(2)" }, "-=0.05");
    endLoop(tl, root);
    return tl;
}

function reservation(root: HTMLElement) {
    const tl = baseTimeline(root);
    const slot = one(root, "[data-slot]");
    const notification = one(root, "[data-notif]");
    tl.set(slot, { backgroundColor: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.7)" })
        .set(notification, { opacity: 0 });
    moveCursorTo(tl, root, slot);
    tl.to(slot, { backgroundColor: "#39FF14", color: "#000000", duration: 0.3 }, "-=0.1")
        .fromTo(notification, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.8)" }, "+=0.2");
    endLoop(tl, root);
    return tl;
}

function boutique(root: HTMLElement) {
    const tl = baseTimeline(root);
    const btn = one(root, "[data-btn]");
    const cart = one(root, "[data-cart]");
    const count = one(root, "[data-count]");
    const dot = one(root, "[data-dot]");
    const notification = one(root, "[data-notif]");
    tl.call(() => { count.textContent = "1"; }).set(notification, { opacity: 0 });
    moveCursorTo(tl, root, btn);
    tl.set(dot, { x: () => pointIn(root, btn).x, y: () => pointIn(root, btn).y, opacity: 1, scale: 1 })
        .to(dot, {
            x: () => pointIn(root, cart).x,
            y: () => pointIn(root, cart).y,
            scale: 0.5,
            duration: 0.55,
            ease: "power2.in",
        })
        .set(dot, { opacity: 0 })
        .call(() => { count.textContent = count.dataset.full ?? "2"; })
        .fromTo(count, { scale: 1.8 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, "<")
        .fromTo(notification, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "back.out(1.8)" }, "+=0.35");
    endLoop(tl, root);
    return tl;
}

const builders: Record<OfferScene, (root: HTMLElement) => gsap.core.Timeline> = {
    vitrine,
    contenu,
    reservation,
    boutique,
};

export function buildSceneTimeline(root: HTMLElement) {
    const scene = root.dataset.scene as OfferScene;
    return builders[scene](root);
}

// Remet le texte final dans les scènes (au démontage ou si les animations sont coupées)
export function restoreScenes(container: HTMLElement) {
    container.querySelectorAll<HTMLElement>("[data-full]").forEach((el) => {
        el.textContent = el.dataset.full ?? el.textContent;
    });
}
