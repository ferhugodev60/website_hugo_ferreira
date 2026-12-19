/**
 * Questions de la demande de devis.
 * Partagé entre le formulaire (affichage) et l'action serveur (validation des réponses).
 */

export interface QuoteOption {
    id: string;
    label: string;
    hint?: string;
}

export const projectOptions = [
    { id: "creation", label: "Créer mon premier site", hint: "Je n'ai pas encore de site internet" },
    { id: "refonte", label: "Refaire mon site", hint: "Une refonte complète de mon site actuel" },
    { id: "ecommerce", label: "Une boutique en ligne", hint: "Vendre mes produits sur internet" },
    { id: "reservation", label: "La réservation en ligne", hint: "Recevoir des rendez-vous ou des réservations" },
    { id: "autre", label: "Autre chose", hint: "Un outil, une application, une idée à creuser" },
] as const satisfies readonly QuoteOption[];

export const activityOptions = [
    { id: "commerce", label: "Commerce, boutique" },
    { id: "artisan", label: "Artisan, bâtiment" },
    { id: "restauration", label: "Restauration" },
    { id: "beaute", label: "Beauté, bien-être" },
    { id: "liberal", label: "Profession libérale" },
    { id: "association", label: "Association" },
    { id: "autre", label: "Autre activité" },
] as const satisfies readonly QuoteOption[];

export const featureOptions = [
    { id: "google", label: "Être trouvé sur Google" },
    { id: "rdv", label: "Prise de rendez-vous" },
    { id: "paiement", label: "Paiement en ligne" },
    { id: "contenu", label: "Modifier mes textes moi-même" },
    { id: "galerie", label: "Galerie de photos" },
    { id: "actualites", label: "Actualités, blog" },
    { id: "avis", label: "Avis clients" },
    { id: "langues", label: "Plusieurs langues" },
] as const satisfies readonly QuoteOption[];

export const budgetOptions = [
    { id: "moins-1500", label: "Moins de 1 500 €" },
    { id: "1500-3000", label: "1 500 à 3 000 €" },
    { id: "3000-5000", label: "3 000 à 5 000 €" },
    { id: "plus-5000", label: "Plus de 5 000 €" },
    { id: "inconnu", label: "Je ne sais pas encore" },
] as const satisfies readonly QuoteOption[];

export const timelineOptions = [
    { id: "vite", label: "Dès que possible" },
    { id: "1-3-mois", label: "D'ici 1 à 3 mois" },
    { id: "pas-presse", label: "Je ne suis pas pressé" },
] as const satisfies readonly QuoteOption[];

export interface QuotePayload {
    project: string;
    activity: string;
    features: string[];
    budget: string;
    timeline: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    message?: string;
    /** Champ piège : invisible pour un humain, rempli par les robots. */
    website?: string;
}

/** Retrouve le libellé d'une réponse à partir de son identifiant. */
export function labelOf(options: readonly QuoteOption[], id: string) {
    return options.find((option) => option.id === id)?.label;
}
