"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
    AlertCircle,
    Briefcase,
    CalendarCheck,
    CalendarDays,
    Check,
    CircleHelp,
    CreditCard,
    Flower2,
    Hammer,
    Images,
    Languages,
    LoaderCircle,
    Newspaper,
    PenLine,
    RefreshCw,
    Search,
    Send,
    ShoppingBag,
    Sparkles,
    Star,
    Store,
    Users,
    UtensilsCrossed,
    type LucideIcon,
} from "lucide-react";
import { sendQuote } from "@/app/actions/sendEmail";
import {
    activityOptions,
    budgetOptions,
    featureOptions,
    projectOptions,
    timelineOptions,
    type QuoteOption,
} from "@/data/quote";
import { gsap, getLenis } from "@/lib/gsap";

const icons: Record<string, LucideIcon> = {
    // Projet
    creation: Sparkles,
    refonte: RefreshCw,
    ecommerce: ShoppingBag,
    reservation: CalendarDays,
    // Activité
    commerce: Store,
    artisan: Hammer,
    restauration: UtensilsCrossed,
    beaute: Flower2,
    liberal: Briefcase,
    association: Users,
    // Fonctionnalités
    google: Search,
    rdv: CalendarCheck,
    paiement: CreditCard,
    contenu: PenLine,
    galerie: Images,
    actualites: Newspaper,
    avis: Star,
    langues: Languages,
};

// Progression affichée à chaque étape. On part de 10 % (jamais une barre vide) et
// les 100 % ne sont atteints qu'une fois la demande réellement envoyée.
const STEPS = [
    { progress: 10, note: "C'est parti" },
    { progress: 30, note: "Bon début" },
    { progress: 50, note: "Déjà la moitié" },
    { progress: 70, note: "On y est presque" },
    { progress: 90, note: "Dernière étape" },
];
const SUCCESS = STEPS.length;
const progressOf = (step: number) => STEPS[step]?.progress ?? 100;

interface Answers {
    project: string;
    activity: string;
    features: string[];
    budget: string;
    timeline: string;
}

const emptyAnswers: Answers = { project: "", activity: "", features: [], budget: "", timeline: "" };
const emptyContact = { name: "", email: "", phone: "", company: "", message: "", website: "" };

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const inputClass =
    "w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-studio-neon/40 focus:bg-white/[0.06]";

// Deux colonnes ; un dernier choix resté seul prend toute la largeur au lieu de laisser un trou
const choiceGridClass = "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:[&>:last-child:nth-child(odd)]:col-span-2";

/* -------------------------------------------------------------------------- */
/* Cartes de choix                                                            */
/* -------------------------------------------------------------------------- */

interface ChoiceProps {
    option: QuoteOption;
    selected: boolean;
    onSelect: (id: string, element: HTMLElement) => void;
    compact?: boolean;
    /** Plusieurs réponses possibles : une pastille vide indique que l'on peut cocher. */
    multiple?: boolean;
}

function Choice({ option, selected, onSelect, compact, multiple }: ChoiceProps) {
    const Icon = icons[option.id] ?? CircleHelp;
    return (
        <button
            type="button"
            data-stagger
            aria-pressed={selected}
            onClick={(event) => onSelect(option.id, event.currentTarget)}
            className={`group relative flex w-full items-center gap-4 rounded-2xl text-left ring-1 ring-inset transition-[background-color,box-shadow] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-studio-neon
                ${compact ? "px-5 py-3.5" : "px-5 py-[1.125rem]"}
                ${selected
                    ? "bg-studio-neon/[0.08] ring-studio-neon/30"
                    : "bg-white/[0.04] ring-transparent hover:bg-white/[0.07]"}`}
        >
            {!compact && (
                <Icon
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={`shrink-0 transition-colors duration-300 ${selected ? "text-studio-neon" : "text-white/45 group-hover:text-white/80"}`}
                />
            )}
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-white">{option.label}</span>
                {option.hint && <span className="mt-1 block text-balance text-xs text-white/55">{option.hint}</span>}
            </span>
            <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-300
                    ${selected ? "bg-studio-neon/15 text-studio-neon" : multiple ? "bg-white/[0.07]" : ""}`}
            >
                <Check data-tick size={12} strokeWidth={3} className={selected ? "opacity-100" : "opacity-0"} />
            </span>
        </button>
    );
}

function StepHeading({ id, children, hint }: { id: string; children: ReactNode; hint?: string }) {
    return (
        <div className="mb-6" data-stagger>
            <h3 id={id} tabIndex={-1} data-step-heading className="text-balance text-xl md:text-2xl font-semibold tracking-tight text-white outline-none">
                {children}
            </h3>
            {hint && <p className="mt-2 text-sm text-white/55">{hint}</p>}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Formulaire de devis par étapes                                             */
/* -------------------------------------------------------------------------- */

export default function Contact() {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Answers>(emptyAnswers);
    const [contact, setContact] = useState(emptyContact);
    const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");

    const sectionRef = useRef<HTMLElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLSpanElement>(null);
    const percentRef = useRef<HTMLSpanElement>(null);
    const shownProgress = useRef({ value: progressOf(0) });
    const direction = useRef(1);
    const previousHeight = useRef(0);
    const isAnimating = useRef(false);
    const isFirstRender = useRef(true);

    // Apparition de la section au scroll
    useEffect(() => {
        const section = sectionRef.current;
        if (!section || prefersReducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.from("[data-intro]", {
                y: 36,
                opacity: 0,
                filter: "blur(6px)",
                stagger: 0.1,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: section, start: "top 75%", toggleActions: "play none none none" },
            });
        }, section);
        return () => ctx.revert();
    }, []);

    // Changement d'étape : la nouvelle étape entre, la carte s'adapte en hauteur
    useLayoutEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const body = bodyRef.current;
        const panel = panelRef.current;
        const card = cardRef.current;
        if (!body || !panel || !card) return;

        panel.querySelector<HTMLElement>("[data-step-heading]")?.focus({ preventScroll: true });

        // Sur mobile, si le haut du formulaire est sorti de l'écran, on y remonte en douceur
        if (card.getBoundingClientRect().top < 0) {
            const lenis = getLenis();
            if (lenis) lenis.scrollTo(card, { offset: -24, duration: 0.8 });
            else card.scrollIntoView({ block: "start" });
        }

        // La barre et le pourcentage avancent ensemble
        const progress = progressOf(step);
        const showProgress = () => {
            const { value } = shownProgress.current;
            if (barRef.current) barRef.current.style.transform = `translateX(${value - 100}%)`;
            if (percentRef.current) percentRef.current.textContent = String(Math.round(value));
        };
        if (prefersReducedMotion()) {
            shownProgress.current.value = progress;
            showProgress();
            isAnimating.current = false;
            return;
        }

        gsap.to(shownProgress.current, { value: progress, duration: 1, ease: "power3.out", overwrite: true, onUpdate: showProgress });
        gsap.fromTo(body, { height: previousHeight.current }, { height: "auto", duration: 0.5, ease: "power3.inOut", clearProps: "height" });
        gsap.fromTo(panel, { x: 48 * direction.current, opacity: 0 }, {
            x: 0,
            opacity: 1,
            duration: 0.45,
            ease: "power3.out",
            onComplete: () => {
                isAnimating.current = false;
            },
        });
        gsap.from(panel.querySelectorAll("[data-stagger]"), { y: 18, opacity: 0, stagger: 0.045, duration: 0.5, ease: "power3.out", delay: 0.05 });

        if (step === SUCCESS) {
            gsap.fromTo("[data-success-ring]", { strokeDashoffset: 190 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", delay: 0.15 });
            gsap.fromTo("[data-success-tick]", { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", delay: 0.8 });
        }
    }, [step]);

    const goTo = (next: number, dir: 1 | -1) => {
        if (isAnimating.current) return;
        isAnimating.current = true;
        direction.current = dir;
        previousHeight.current = bodyRef.current?.offsetHeight ?? 0;

        if (prefersReducedMotion() || !panelRef.current) {
            setStep(next);
            return;
        }
        gsap.to(panelRef.current, {
            x: -48 * dir,
            opacity: 0,
            duration: 0.28,
            ease: "power2.in",
            onComplete: () => setStep(next),
        });
    };

    // Petit rebond de la coche quand on choisit une réponse
    const popTick = (element: HTMLElement) => {
        if (prefersReducedMotion()) return;
        gsap.fromTo(element.querySelector("[data-tick]"), { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
    };

    // Choix unique : on passe automatiquement à la question suivante
    const chooseAndAdvance = (key: "project" | "activity") => (id: string, element: HTMLElement) => {
        setAnswers((current) => ({ ...current, [key]: id }));
        popTick(element);
        window.setTimeout(() => goTo(step + 1, 1), prefersReducedMotion() ? 0 : 380);
    };

    const choose = (key: "budget" | "timeline") => (id: string, element: HTMLElement) => {
        setAnswers((current) => ({ ...current, [key]: id }));
        popTick(element);
    };

    const toggleFeature = (id: string, element: HTMLElement) => {
        const adding = !answers.features.includes(id);
        setAnswers((current) => ({
            ...current,
            features: adding ? [...current.features, id] : current.features.filter((feature) => feature !== id),
        }));
        if (adding) popTick(element);
    };

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (status === "sending") return;
        setStatus("sending");
        try {
            const result = await sendQuote({ ...answers, ...contact });
            if (result.success) {
                setStatus("idle");
                goTo(SUCCESS, 1);
            } else {
                setStatus("error");
            }
        } catch {
            setStatus("error");
        }
    };

    const restart = () => {
        setAnswers(emptyAnswers);
        setContact(emptyContact);
        goTo(0, -1);
    };

    const backButton = (
        <button
            type="button"
            onClick={() => goTo(step - 1, -1)}
            className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-white/60 transition-colors hover:text-white cursor-pointer md:-ml-4 md:w-auto md:justify-start md:py-3"
        >
            Retour
        </button>
    );

    const nextButton = (label: string, disabled = false) => (
        <button
            type="button"
            disabled={disabled}
            onClick={() => goTo(step + 1, 1)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-studio-neon px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-white md:w-auto md:py-3 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30 cursor-pointer"
        >
            {label}
        </button>
    );

    const firstName = contact.name.trim().split(/\s+/)[0];

    return (
        <section ref={sectionRef} className="relative w-full max-w-6xl mx-auto px-6 py-24 md:py-30">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_60%,rgba(57,255,20,0.07),transparent_70%)]" />

            <div className="relative mb-12 text-center">
                <h2 data-intro className="text-balance text-3xl md:text-5xl font-bold tracking-tight text-white leading-[1.1]">
                    Parlez-moi de <span className="text-studio-neon">votre projet</span>
                </h2>
                <p data-intro className="mx-auto mt-4 max-w-xl text-sm md:text-base text-white/60 leading-relaxed">
                    Cinq questions rapides, et je vous recontacte pour un appel gratuit de 20 minutes avec une
                    première idée de prix.
                </p>
            </div>

            <div
                ref={cardRef}
                data-intro
                className="relative mx-auto max-w-3xl scroll-mt-6 md:rounded-[2rem] md:border md:border-white/[0.06] md:bg-[#101110]/90 md:shadow-2xl md:shadow-black/40 md:backdrop-blur-xl"
            >
                {/* Progression (sur mobile, pas de cadre autour du formulaire : les choix sont déjà des cartes) */}
                <div className="md:px-10 md:pt-9">
                    <div className="flex items-baseline justify-between gap-4">
                        <p className="flex items-baseline gap-2.5">
                            <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                                {/* Valeur initiale : ensuite mise à jour par l'animation */}
                                <span ref={percentRef}>{progressOf(0)}</span>
                                <span className="ml-1 text-base font-medium text-white/50">%</span>
                            </span>
                            <span className="text-sm text-white/55">{STEPS[step]?.note ?? "C'est terminé"}</span>
                        </p>
                        {step < SUCCESS && (
                            <span className="shrink-0 text-xs text-white/50 tabular-nums">
                                {step + 1} sur {STEPS.length}
                            </span>
                        )}
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Progression de votre demande"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progressOf(step)}
                        className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"
                    >
                        <span
                            ref={barRef}
                            className="block h-full rounded-full bg-gradient-to-r from-emerald-500/50 via-emerald-400 to-studio-neon"
                            style={{ transform: `translateX(${progressOf(0) - 100}%)` }}
                        />
                    </div>
                </div>

                <div ref={bodyRef} className="overflow-hidden">
                    <div ref={panelRef} className="pt-8 md:p-10">
                        {step === 0 && (
                            <div role="group" aria-labelledby="quote-step-project">
                                <StepHeading id="quote-step-project" hint="Choisissez ce qui ressemble le plus à votre besoin.">
                                    Qu&apos;est-ce qui vous amène ?
                                </StepHeading>
                                <div className={choiceGridClass}>
                                    {projectOptions.map((option) => (
                                        <Choice
                                            key={option.id}
                                            option={option}
                                            selected={answers.project === option.id}
                                            onSelect={chooseAndAdvance("project")}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 1 && (
                            <div role="group" aria-labelledby="quote-step-activity">
                                <StepHeading id="quote-step-activity">Quelle est votre activité ?</StepHeading>
                                <div className={choiceGridClass}>
                                    {activityOptions.map((option) => (
                                        <Choice
                                            key={option.id}
                                            option={option}
                                            selected={answers.activity === option.id}
                                            onSelect={chooseAndAdvance("activity")}
                                        />
                                    ))}
                                </div>
                                <div className="mt-8 flex flex-col md:flex-row">{backButton}</div>
                            </div>
                        )}

                        {step === 2 && (
                            <div role="group" aria-labelledby="quote-step-features">
                                <StepHeading id="quote-step-features" hint="Plusieurs choix possibles. Rien ne vous parle ? Passez simplement à la suite.">
                                    De quoi votre site a-t-il besoin ?
                                </StepHeading>
                                <div className={choiceGridClass}>
                                    {featureOptions.map((option) => (
                                        <Choice
                                            key={option.id}
                                            multiple
                                            option={option}
                                            selected={answers.features.includes(option.id)}
                                            onSelect={toggleFeature}
                                        />
                                    ))}
                                </div>
                                <div className="mt-8 flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-between">
                                    {backButton}
                                    {nextButton(answers.features.length ? "Continuer" : "Passer")}
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div>
                                <StepHeading id="quote-step-budget">Votre budget et vos délais</StepHeading>
                                <div role="group" aria-labelledby="quote-budget-label">
                                    <p id="quote-budget-label" data-stagger className="mb-3 text-sm font-medium text-white/80">
                                        Quel budget envisagez-vous ?
                                    </p>
                                    <div className={choiceGridClass}>
                                        {budgetOptions.map((option) => (
                                            <Choice
                                                key={option.id}
                                                compact
                                                option={option}
                                                selected={answers.budget === option.id}
                                                onSelect={choose("budget")}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div role="group" aria-labelledby="quote-timeline-label" className="mt-7">
                                    <p id="quote-timeline-label" data-stagger className="mb-3 text-sm font-medium text-white/80">
                                        Pour quand ?
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {timelineOptions.map((option) => (
                                            <Choice
                                                key={option.id}
                                                compact
                                                option={option}
                                                selected={answers.timeline === option.id}
                                                onSelect={choose("timeline")}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-8 flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-between">
                                    {backButton}
                                    {nextButton("Continuer", !answers.budget || !answers.timeline)}
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <form onSubmit={onSubmit}>
                                <StepHeading id="quote-step-contact" hint="Pour vous recontacter et fixer notre appel.">
                                    Où puis-je vous répondre ?
                                </StepHeading>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <label data-stagger className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-white/60">Nom et prénom</span>
                                        <input
                                            required
                                            maxLength={100}
                                            autoComplete="name"
                                            value={contact.name}
                                            onChange={(event) => setContact({ ...contact, name: event.target.value })}
                                            placeholder="Marie Dupont"
                                            className={inputClass}
                                        />
                                    </label>
                                    <label data-stagger className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-white/60">Email</span>
                                        <input
                                            required
                                            type="email"
                                            maxLength={200}
                                            autoComplete="email"
                                            value={contact.email}
                                            onChange={(event) => setContact({ ...contact, email: event.target.value })}
                                            placeholder="vous@exemple.com"
                                            className={inputClass}
                                        />
                                    </label>
                                    <label data-stagger className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-white/60">Téléphone (facultatif)</span>
                                        <input
                                            type="tel"
                                            maxLength={30}
                                            autoComplete="tel"
                                            value={contact.phone}
                                            onChange={(event) => setContact({ ...contact, phone: event.target.value })}
                                            placeholder="06 00 00 00 00"
                                            className={inputClass}
                                        />
                                    </label>
                                    <label data-stagger className="block">
                                        <span className="mb-1.5 block text-xs font-medium text-white/60">Nom de votre activité (facultatif)</span>
                                        <input
                                            maxLength={120}
                                            autoComplete="organization"
                                            value={contact.company}
                                            onChange={(event) => setContact({ ...contact, company: event.target.value })}
                                            placeholder="Boulangerie Dupont"
                                            className={inputClass}
                                        />
                                    </label>
                                    <label data-stagger className="block sm:col-span-2">
                                        <span className="mb-1.5 block text-xs font-medium text-white/60">Un détail à ajouter ? (facultatif)</span>
                                        <textarea
                                            rows={3}
                                            maxLength={2000}
                                            value={contact.message}
                                            onChange={(event) => setContact({ ...contact, message: event.target.value })}
                                            placeholder="Votre site actuel, une idée, vos disponibilités pour l'appel..."
                                            className={`${inputClass} resize-none`}
                                        />
                                    </label>
                                </div>

                                {/* Champ piège anti-robots, invisible pour les visiteurs */}
                                <div className="hidden" aria-hidden="true">
                                    <label>
                                        Ne pas remplir
                                        <input
                                            tabIndex={-1}
                                            autoComplete="off"
                                            value={contact.website}
                                            onChange={(event) => setContact({ ...contact, website: event.target.value })}
                                        />
                                    </label>
                                </div>

                                <p data-stagger className="mt-5 text-xs text-white/50 leading-relaxed">
                                    Vos réponses servent uniquement à préparer votre devis.{" "}
                                    <Link href="/confidentialite" className="underline hover:text-studio-neon">
                                        Politique de confidentialité
                                    </Link>
                                </p>

                                {status === "error" && (
                                    <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-red-400">
                                        <AlertCircle size={16} aria-hidden="true" /> L&apos;envoi n&apos;a pas fonctionné, réessayez dans un instant.
                                    </p>
                                )}

                                <div className="mt-8 flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-between">
                                    {backButton}
                                    <button
                                        type="submit"
                                        disabled={status === "sending"}
                                        className="flex w-full items-center justify-center gap-2 rounded-full bg-studio-neon px-6 py-3.5 text-sm font-semibold text-black md:w-auto md:py-3 md:shadow-[0_0_30px_-8px_rgba(57,255,20,0.7)] transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60 cursor-pointer"
                                    >
                                        {status === "sending" ? (
                                            <>
                                                <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> Envoi...
                                            </>
                                        ) : (
                                            <>
                                                Envoyer ma demande <Send size={16} aria-hidden="true" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}

                        {step === SUCCESS && (
                            <div role="status" className="flex flex-col items-center py-6 text-center">
                                <svg data-stagger viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
                                    <circle cx="32" cy="32" r="30" fill="rgba(57,255,20,0.08)" />
                                    <circle
                                        data-success-ring
                                        cx="32"
                                        cy="32"
                                        r="30"
                                        fill="none"
                                        stroke="#39FF14"
                                        strokeWidth="2"
                                        strokeDasharray="190"
                                        strokeLinecap="round"
                                        transform="rotate(-90 32 32)"
                                    />
                                    <path
                                        data-success-tick
                                        d="M20 33 L28 41 L44 24"
                                        fill="none"
                                        stroke="#39FF14"
                                        strokeWidth="3"
                                        strokeDasharray="40"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                                <h3 data-step-heading tabIndex={-1} data-stagger className="mt-6 text-2xl md:text-3xl font-bold tracking-tight text-white outline-none">
                                    Merci{firstName ? ` ${firstName}` : ""}, c&apos;est envoyé !
                                </h3>
                                <p data-stagger className="mt-3 max-w-md text-sm md:text-base text-white/60 leading-relaxed">
                                    J&apos;ai bien reçu votre demande. Je vous recontacte rapidement pour fixer notre appel
                                    gratuit de 20 minutes.
                                </p>
                                <button
                                    data-stagger
                                    type="button"
                                    onClick={restart}
                                    className="mt-8 text-sm font-semibold text-white/50 underline underline-offset-4 transition-colors hover:text-studio-neon cursor-pointer"
                                >
                                    Faire une autre demande
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
